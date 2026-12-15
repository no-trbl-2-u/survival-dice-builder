import { describe, expect, it } from 'vitest'
import { compareTable, minutesPerRound, timingReport, type TimedExport } from './report.ts'
import { EMPTY_TALLY, summarize, type RunResult, type Summary } from './run.ts'

const result = (
  seed: number,
  endRound: number,
  capReachedRound: number | null = null,
): RunResult => ({
  seed,
  endRound,
  cause: 'base',
  baseHealth: 0,
  level: 2,
  actions: 10,
  skills: [],
  milestones: [],
  baseCurve: [],
  enemyCurve: [],
  levelCurve: [1, 1, 2, 2, 2, 3],
  capReachedRound,
  error: null,
  tally: {
    ...EMPTY_TALLY,
    hits: 3,
    defensesBuilt: endRound,
    combats: endRound,
    placements: 2 * endRound,
    spillOvers: endRound,
  },
})

describe('compareTable', () => {
  it('puts both summaries side by side', () => {
    const a = summarize([result(1, 10), result(2, 12)])
    const b = summarize([result(1, 14, 7), result(2, 16)])
    const md = compareTable([
      { name: 'default', summary: a },
      { name: 'hard.json', summary: b },
    ])
    expect(md).toContain('| | A: default | B: hard.json |')
    expect(md).toContain('| Median end round | 10 | 14 |')
    expect(md).toContain('| Middle half | 10-12 | 14-16 |')
    expect(md).toContain('| Causes | base 2 | base 2 |')
    expect(md).toContain('| Median level at round 3 / 6 / 9 | 2 / 3 / - | 2 / 3 / - |')
    expect(md).toContain('| Runs that reach the miniature limit | 0 of 2 | 1 of 2 |')
    expect(md).toContain('| Median round the limit is first reached | - | 7 |')
    // Play totals add every run's tally (phase 36).
    expect(md).toContain('| Enemy hits taken (all runs) | 6 | 6 |')
    expect(md).toContain('| Defenses built | 22 | 30 |')
    expect(md).toContain('pnpm sim -- timing')
    // Table upkeep per Combat (phase 38): totals over combats.
    expect(md).toContain('| Placements per Combat | 2.00 | 2.00 |')
    expect(md).toContain('| Spill-overs per Combat | 1.00 | 1.00 |')
    expect(md).toContain('| Promotions per Combat | 0.00 | 0.00 |')
  })

  it('takes N sides, a lettered column each (phase 38)', () => {
    const s = (end: number) => summarize([result(1, end)])
    const md = compareTable([
      { name: 'default', summary: s(6) },
      { name: 'rec', summary: s(9) },
      { name: 'exp', summary: s(7) },
    ])
    expect(md).toContain('| | A: default | B: rec | C: exp |')
    expect(md).toContain('| --- | --- | --- | --- |')
    expect(md).toContain('| Median end round | 6 | 9 | 7 |')
  })

  it('shows - for upkeep when no Combat was played', () => {
    const none = summarize([])
    expect(
      compareTable([
        { name: 'a', summary: none },
        { name: 'b', summary: none },
      ]),
    ).toContain('| Placements per Combat | - | - |')
  })

  it('fills every row from its own summary field', () => {
    // Every field differs, so a row reading the wrong field shows.
    const summary: Summary = {
      runs: 20,
      errors: 1,
      stalled: 2,
      medianEndRound: 11,
      middleHalf: [9, 13],
      minEndRound: 4,
      maxEndRound: 18,
      causes: { stall: 2, base: 15, players: 3 },
      milestones: {},
      medianLevel: 5,
      levelAt: { '3': 2, '6': 3, '9': 4 },
      capReached: 6,
      medianCapRound: 8,
      rounds: {},
      totals: {
        hits: 31,
        cancelled: 32,
        healthLost: 33,
        knockouts: 34,
        enemiesDefeated: 35,
        defensesBuilt: 36,
        repaired: 37,
        upgradesBought: 38,
        placements: 21,
        spillOvers: 7,
        promotions: 3,
        combats: 14,
      },
    }
    expect(compareTable([{ name: 'only', summary }])).toBe(
      [
        '| | A: only |',
        '| --- | --- |',
        '| Runs | 20 |',
        '| Errors | 1 |',
        '| Stalled | 2 |',
        '| Median end round | 11 |',
        '| Middle half | 9-13 |',
        '| Range | 4-18 |',
        '| Median level | 5 |',
        '| Median level at round 3 / 6 / 9 | 2 / 3 / 4 |',
        '| Runs that reach the miniature limit | 6 of 20 |',
        '| Median round the limit is first reached | 8 |',
        '| Causes | base 15, players 3, stall 2 |',
        '| Enemy hits taken (all runs) | 31 |',
        '| Enemy dice cancelled | 32 |',
        '| Health lost | 33 |',
        '| Knock-outs | 34 |',
        '| Enemies defeated | 35 |',
        '| Defenses built | 36 |',
        '| Health repaired | 37 |',
        '| Upgrades bought | 38 |',
        '| Placements per Combat | 1.50 |',
        '| Spill-overs per Combat | 0.50 |',
        '| Promotions per Combat | 0.21 |',
        '',
        'Bot runs have no wall clock, so minutes per round come only from real run exports:',
        '`pnpm sim -- timing <export.json ...>`.',
      ].join('\n'),
    )
  })
})

describe('timingReport', () => {
  const run: TimedExport = {
    seed: 4,
    round: 3,
    sessionMs: 360_000,
    timing: {
      byPhase: { prepare: 240_000, combat: 120_000 },
      byDecision: { playCard: 300_000, roll: 60_000 },
      byRound: { '1': 60_000, '2': 120_000, '3': 180_000 },
    },
  }

  it('gives minutes per round as the mean over rounds', () => {
    expect(minutesPerRound(run)).toBe(2)
    expect(minutesPerRound({ seed: 1, round: 1 })).toBeNaN()
  })

  it('reports shares and skips files without timing', () => {
    const md = timingReport([
      { name: 'a.json', data: run },
      { name: 'old.json', data: { seed: 9, round: 2 } },
    ])
    expect(md).toContain('Exports: 2 (1 with timing).')
    expect(md).toContain('Median minutes per round: 2.0.')
    expect(md).toContain('| a.json | 4 | 3 | 6.0 | 2.0 |')
    expect(md).toContain('| prepare | 4.0 | 67% |')
    expect(md).toContain('| roll | 1.0 | 17% |')
  })

  it('adds buckets over exports, sorts shares and takes the median of sorted rounds', () => {
    const minutes = (n: number) => n * 60_000
    const timed = (
      seed: number,
      perRound: number,
      phase: number,
      decision: number,
    ): TimedExport => ({
      seed,
      round: 1,
      timing: {
        byPhase: { combat: minutes(phase), prepare: minutes(1) },
        byDecision: { roll: minutes(decision) },
        byRound: { '1': minutes(perRound) },
      },
    })
    const md = timingReport([
      {
        name: 'empty.json',
        data: { seed: 4, round: 0, timing: { byPhase: {}, byDecision: {}, byRound: {} } },
      },
      { name: 'a.json', data: timed(1, 4, 2, 1) },
      { name: 'b.json', data: timed(2, 1, 1, 2) },
      { name: 'c.json', data: timed(3, 2, 3, 1) },
    ])
    expect(md).toBe(
      [
        'Exports: 4 (4 with timing).',
        // Rounds 4, 1 and 2 minutes long: the median of the sorted 1, 2, 4 is 2; the export
        // with no rounds is left out of it.
        'Median minutes per round: 2.0.',
        '',
        '| File | Seed | Rounds | Session minutes | Minutes per round |',
        '| --- | --- | --- | --- | --- |',
        '| empty.json | 4 | 0 | 0.0 | - |',
        '| a.json | 1 | 1 | 0.0 | 4.0 |',
        '| b.json | 2 | 1 | 0.0 | 1.0 |',
        '| c.json | 3 | 1 | 0.0 | 2.0 |',
        '',
        '| Phase | Minutes | Share |',
        '| --- | --- | --- |',
        '| combat | 6.0 | 67% |',
        '| prepare | 3.0 | 33% |',
        '',
        '| Decision | Minutes | Share |',
        '| --- | --- | --- |',
        '| roll | 4.0 | 100% |',
        '',
        'Time while the tab is hidden still counts, under the phase it happened in.',
      ].join('\n'),
    )
  })
})
