import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'

/**
 * The `pnpm sim` wiring: argument parsing, command dispatch, `--out` paths and exit codes. The
 * reports themselves are pinned in format, report, sweep, playtests, skillOdds and decisions
 * tests; this file runs the real CLI in a child process with tiny batches (and one default batch
 * of 200, a few seconds). `kit` is left out:
 * it rewrites the committed playtest kit in place.
 */
const CLI = path.join(import.meta.dirname, 'cli.ts')
const REPO = path.resolve(import.meta.dirname, '..', '..', '..')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sim-cli-'))
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }))

/** Runs the CLI with `INIT_CWD` (where the user typed `pnpm sim`) set to `cwd`. */
const sim = (args: string[], cwd = tmp) => {
  const r = spawnSync(process.execPath, [CLI, ...args], {
    cwd: path.dirname(CLI),
    env: { ...process.env, INIT_CWD: cwd },
    encoding: 'utf-8',
    timeout: 60_000,
  })
  return { status: r.status, out: r.stdout, err: r.stderr }
}

/** A timed run export of seed `seed`: 2 rounds of 9 minutes each. */
const timed = (seed: number) => ({
  seed,
  round: 2,
  players: 1,
  sessionMs: 18 * 60_000,
  timing: {
    byPhase: { prepare: 10 * 60_000, combat: 8 * 60_000 },
    byDecision: { roll: 18 * 60_000 },
    byRound: { 1: 9 * 60_000, 2: 9 * 60_000 },
  },
})

describe('pnpm sim (batch)', () => {
  it('plays the batch with the runs and seed given and checks the target band', () => {
    const r = sim(['--', '--runs', '2', '--seed', '1'])
    expect(r.status).toBe(0)
    expect(r.out).toContain('runs 2, errors 0')
    expect(r.out).toMatch(/target band 8-14: (inside|outside)/)
  })

  it('writes --out as CSV or JSON, relative to where pnpm sim was run', () => {
    const csv = sim(['--runs', '2', '--out', 'runs.csv'])
    expect(csv.status).toBe(0)
    expect(csv.out).toContain('wrote runs.csv')
    expect(fs.readFileSync(path.join(tmp, 'runs.csv'), 'utf-8').trim().split('\n')).toHaveLength(3)

    const json = sim(['--runs', '2', '--out', 'runs.json'])
    expect(json.status).toBe(0)
    expect(() => JSON.parse(fs.readFileSync(path.join(tmp, 'runs.json'), 'utf-8'))).not.toThrow()
  })

  it('reads a partial --config file over the default config', () => {
    fs.writeFileSync(path.join(tmp, 'partial.json'), '{}')
    const r = sim(['--runs', '1', '--config', 'partial.json'])
    expect(r.status).toBe(0)
    expect(r.out).toContain('runs 1, errors 0')
  })

  it('prints the usage for --help and exits 0', () => {
    const r = sim(['--help'])
    expect(r.status).toBe(0)
    expect(r.out).toMatch(/^Usage:/)
  })

  it('stops on a seat count outside 1-4 or an unknown bot policy', () => {
    for (const n of ['0', '5', '1.5']) {
      const seats = sim(['--runs', '1', '--seats', n])
      expect(seats.status).not.toBe(0)
      expect(seats.err).toContain('--seats must be 1-4')
    }

    const policy = sim(['--runs', '1', '--policy', 'reckless'])
    expect(policy.status).not.toBe(0)
    expect(policy.err).toContain('--policy must be default, turtle, defender')
  })

  // The default batch takes a few seconds alone and more under the full suite's load, so it
  // gets the child process's own 60 s budget rather than the 5 s test default.
  it('plays 200 runs when --runs is left out', { timeout: 60_000 }, () => {
    expect(sim([]).out).toContain('runs 200, errors 0')
  })

  it('starts the batch at --seed', () => {
    const r = sim(['--runs', '2', '--seed', '7', '--out', 'seeded.csv'])
    expect(r.status).toBe(0)
    const rows = fs.readFileSync(path.join(tmp, 'seeded.csv'), 'utf-8').trim().split('\n')
    expect(rows.slice(1).map((row) => row.split(',')[0])).toEqual(['7', '8'])
  })

  it('plays --rec and --exp as their named option sets, like --config rec and --config exp', () => {
    const plain = sim(['--runs', '2']).out
    for (const name of ['rec', 'exp']) {
      const flag = sim(['--runs', '2', `--${name}`]).out
      expect(flag).toBe(sim(['--runs', '2', '--config', name]).out)
      expect(flag).not.toBe(plain)
    }
  })

  it('reads a flag value as a value, never as a flag', () => {
    // "tohelp" minus its first two letters is "help"; only "--help" asks for the usage.
    const r = sim(['--runs', '1', '--out', 'tohelp'])
    expect(r.status).toBe(0)
    expect(r.out).toContain('runs 1, errors 0')
  })
})

describe('pnpm sim compare', () => {
  it('names each side and its bot, and --b-policy sets only side B', () => {
    const r = sim([
      'compare',
      '--a',
      'default',
      '--b',
      'rec',
      '--b-policy',
      'defender',
      '--runs',
      '1',
    ])
    expect(r.status).toBe(0)
    expect(r.out).toContain('| | A: default | B: rec (defender bot) |')
  })

  it('reads the command after a leading --, as pnpm passes it', () => {
    const r = sim(['--', 'compare', '--a', 'default', '--b', 'exp', '--runs', '1'])
    expect(r.status).toBe(0)
    expect(r.out).toContain('| | A: default | B: exp |')
  })

  it('--policy sets both sides, and a bad side policy names its own flag', () => {
    const r = sim(['compare', '--b', 'rec', '--policy', 'defender', '--runs', '1'])
    expect(r.status).toBe(0)
    expect(r.out).toContain('| | A: default (defender bot) | B: rec (defender bot) |')

    const bad = sim(['compare', '--a-policy', 'reckless', '--runs', '1'])
    expect(bad.status).not.toBe(0)
    expect(bad.err).toContain('--a-policy must be default, turtle, defender')
  })

  it('writes the table to --out', () => {
    const r = sim(['compare', '--configs', 'default,exp', '--runs', '1', '--out', 'compare.md'])
    expect(r.status).toBe(0)
    expect(fs.readFileSync(path.join(tmp, 'compare.md'), 'utf-8')).toContain('default')
  })

  it('needs 2 or more --configs', () => {
    const r = sim(['compare', '--configs', 'default', '--runs', '1'])
    expect(r.status).not.toBe(0)
    expect(r.err).toContain('--configs needs 2 or more configs')
  })
})

describe('pnpm sim sweep', () => {
  it('plays a row for every value and seat count', () => {
    const r = sim(['sweep', '--set', 'spawn.rampEvery=2,3', '--seats', '1,2', '--runs', '1'])
    expect(r.status).toBe(0)
    expect(r.out).toContain('Sweep over default')
    expect(r.out.split('\n').filter((l) => /^\| [23] \| [12] \| default \|/.test(l))).toHaveLength(
      4,
    )
  })

  it('plays a row for every bot in a --policy list, over --base', () => {
    const r = sim([
      'sweep',
      '--set',
      'spawn.rampEvery=2',
      '--policy',
      'default,defender',
      '--base',
      'rec',
      '--runs',
      '1',
    ])
    expect(r.status).toBe(0)
    expect(r.out).toContain('Sweep over rec')
    expect(r.out).toMatch(/^\| 2 \| 1 \| default \|/m)
    expect(r.out).toMatch(/^\| 2 \| 1 \| defender \|/m)
  })

  it('reads the --base config, and stops when it cannot', () => {
    const r = sim(['sweep', '--set', 'spawn.rampEvery=2', '--base', 'missing.json', '--runs', '1'])
    expect(r.status).not.toBe(0)
    expect(r.err).toContain('missing.json')
  })

  it('needs a --set and seat counts of 1-4', () => {
    expect(sim(['sweep', '--runs', '1']).err).toContain('sweep needs at least 1 --set')
    // A --set with nothing after it is no --set.
    expect(sim(['sweep', '--runs', '1', '--set']).err).toContain('sweep needs at least 1 --set')
    for (const list of ['1,5', '0,1', '1.5']) {
      const seats = sim(['sweep', '--set', 'spawn.rampEvery=2', '--seats', list, '--runs', '1'])
      expect(seats.status).not.toBe(0)
      expect(seats.err).toContain('--seats must be 1-4 (a list: 1,2,4)')
    }
  })
})

describe('pnpm sim timing, playtests, odds, decisions, rules', () => {
  it('timing with no export files prints the usage and exits 1', () => {
    const r = sim(['timing'])
    expect(r.status).toBe(1)
    expect(r.out).toMatch(/^Usage:/)
  })

  it('timing reads each export named, but not the --out file', () => {
    fs.writeFileSync(path.join(tmp, 'timed.json'), JSON.stringify(timed(3)))
    const r = sim(['timing', 'timed.json', '--out', 'timing.md'])
    expect(r.status).toBe(0)
    expect(r.out).toContain('Exports: 1 (1 with timing).')
    expect(r.out).toContain('| timed.json | 3 | 2 |')
    expect(fs.readFileSync(path.join(tmp, 'timing.md'), 'utf-8')).toContain(
      '| timed.json | 3 | 2 |',
    )
  })

  it("playtests reads the folder's run files in name order, against --estimate", () => {
    const dir = path.join(tmp, 'sessions')
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'b.json'), JSON.stringify(timed(2)))
    fs.writeFileSync(path.join(dir, 'a.json'), JSON.stringify(timed(1)))
    fs.writeFileSync(path.join(dir, 'notes.md'), 'not a run file')
    const r = sim(['playtests', '--dir', 'sessions', '--estimate', '10'])
    expect(r.status).toBe(0)
    expect(r.out).toContain('| Sessions (with timing) | 2 (2) |')
    expect(r.out).toContain('| Against the estimate (10 min) |')
    expect(r.out.indexOf('| a.json |')).toBeGreaterThan(-1)
    expect(r.out.indexOf('| a.json |')).toBeLessThan(r.out.indexOf('| b.json |'))
  })

  it('playtests reads an empty folder as no sessions', () => {
    fs.mkdirSync(path.join(tmp, 'runs'), { recursive: true })
    const r = sim(['playtests', '--dir', 'runs'])
    expect(r.status).toBe(0)
    expect(r.out).toContain('No sessions yet')
  })

  it('odds checks the default Skill proposal and writes --json', () => {
    const json = path.join(tmp, 'odds.json')
    const r = sim(['odds', '--json', json], REPO)
    expect(r.status).toBe(0)
    expect(r.out).toMatch(/^\d+ Skills from docs\/design\/skills-v1\/skills\.proposal\.json/)
    const rows = JSON.parse(fs.readFileSync(json, 'utf-8')) as { chance: number[] }[]
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every((row) => row.chance.length === 6)).toBe(true)
  })

  it('odds reads --file and writes the table to --out', () => {
    const file = path.join(tmp, 'one-skill.json')
    const proposal = JSON.parse(
      fs.readFileSync(path.join(REPO, 'docs/design/skills-v1/skills.proposal.json'), 'utf-8'),
    ) as { skills: unknown[] }
    fs.writeFileSync(file, JSON.stringify({ skills: proposal.skills.slice(0, 1) }))
    const r = sim(['odds', '--file', file, '--out', 'odds.md'])
    expect(r.status).toBe(0)
    expect(r.out).toContain(`1 Skills from ${file}`)
    expect(fs.readFileSync(path.join(tmp, 'odds.md'), 'utf-8')).toContain(`1 Skills from ${file}`)
  })

  it('decisions and rules print their markdown, and --out writes it', () => {
    expect(sim(['decisions']).out).toMatch(/^# Decisions waiting on the designer/)
    expect(sim(['rules']).out).toMatch(/^# Rules as played/)
    const r = sim(['rules', '--out', 'rules.md'])
    expect(r.out).toContain('wrote rules.md')
    expect(fs.readFileSync(path.join(tmp, 'rules.md'), 'utf-8')).toMatch(/^# Rules as played/)
    const d = sim(['decisions', '--out', 'decisions.md'])
    expect(d.out).toBe('wrote decisions.md\n')
    expect(fs.readFileSync(path.join(tmp, 'decisions.md'), 'utf-8')).toMatch(
      /^# Decisions waiting on the designer/,
    )
  })
})
