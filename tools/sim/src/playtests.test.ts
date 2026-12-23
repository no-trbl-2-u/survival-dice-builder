import { describe, expect, it } from 'vitest'
import { playtestReport, summarizePlaytests, verdict, type PlaytestExport } from './playtests.ts'
import { timingReport } from './report.ts'

const run = (
  round: number,
  minutesPerRound: number | null,
  extra: Partial<PlaytestExport> = {},
): PlaytestExport => {
  const ms = (minutesPerRound ?? 0) * 60_000
  const byRound = Object.fromEntries(Array.from({ length: round }, (_, i) => [String(i + 1), ms]))
  return {
    seed: round,
    round,
    endedBecause: 'base',
    players: 1,
    ...(minutesPerRound === null
      ? {}
      : {
          sessionMs: ms * round,
          timing: { byPhase: { combat: ms * round }, byDecision: { roll: ms * round }, byRound },
        }),
    ...extra,
  }
}

describe('playtest summary', () => {
  const runs = [
    run(10, 7),
    run(12, 9, { players: 2, endedBecause: 'player' }),
    run(14, 8),
    run(9, null, { endedBecause: null }),
  ]

  it('counts sessions, players, causes; minutes only from timed runs', () => {
    const s = summarizePlaytests(runs)
    expect(s.sessions).toBe(4)
    expect(s.timed).toBe(3)
    expect(s.byPlayers).toEqual({ '1p': 3, '2p': 1 })
    expect(s.causes).toEqual({ base: 2, player: 1, unfinished: 1 })
    expect(s.medianEndRound).toBe(10)
    expect(s.medianMinutesPerRound).toBe(8)
    expect(s.medianSessionMinutes).toBe(108)
    expect(s.ratio).toBeCloseTo(8 / 8.5)
  })

  it('compares with the 8-9 minute band', () => {
    expect(verdict(8.4)).toBe('on the estimate (8-9)')
    expect(verdict(6)).toMatch(/^faster/)
    expect(verdict(11)).toMatch(/^slower/)
    expect(verdict(Number.NaN)).toBe('no timed sessions yet')
  })

  it('counts both band edges as on the estimate', () => {
    expect(verdict(8)).toBe('on the estimate (8-9)')
    expect(verdict(9)).toBe('on the estimate (8-9)')
  })

  it('divides by the estimate it is given, in the summary and the report', () => {
    expect(summarizePlaytests(runs, 10).ratio).toBeCloseTo(0.8)
    const md = playtestReport(
      runs.map((data, i) => ({ name: `s${i}.json`, data })),
      10,
    )
    expect(md).toContain('| Against the estimate (10 min) | 0.80x: on the estimate (8-9) |')
  })

  it('times only runs with both a session time and a timing block', () => {
    const { timing, ...noTiming } = run(11, 20)
    const { sessionMs, ...noSession } = run(11, 20)
    expect(timing).toBeDefined()
    expect(sessionMs).toBeDefined()
    const s = summarizePlaytests([...runs, noTiming, noSession])
    expect(s.sessions).toBe(6)
    expect(s.timed).toBe(3)
    expect(s.medianMinutesPerRound).toBe(8)
    expect(s.medianSessionMinutes).toBe(108)
  })

  it('leaves a timed run with no rounds out of the minutes per round', () => {
    const empty = run(3, 30, { timing: { byPhase: {}, byDecision: {}, byRound: {} } })
    expect(summarizePlaytests([empty, ...runs]).medianMinutesPerRound).toBe(8)
  })

  it('counts a run with no player count as 1 player', () => {
    const { players, ...solo } = run(10, 7)
    expect(players).toBe(1)
    expect(summarizePlaytests([solo]).byPlayers).toEqual({ '1p': 1 })
    expect(playtestReport([{ name: 'p.json', data: solo }])).toContain('| p.json | 1 | 10 |')
  })

  it('writes the report table with the estimate line', () => {
    const md = playtestReport(runs.map((data, i) => ({ name: `s${i}.json`, data })))
    expect(md).toContain('| Sessions (with timing) | 4 (3) |')
    expect(md).toContain('| Against the estimate (8.5 min) | 0.94x: on the estimate (8-9) |')
    expect(md).toContain('| s3.json | 1 | 9 | unfinished | - | - |')
    expect(md).toContain('## Where the time went')
  })

  it('writes every measure and every file row, then the timing report', () => {
    const files = runs.map((data, i) => ({ name: `s${i}.json`, data }))
    expect(playtestReport(files)).toBe(
      [
        '| Measure | Value |',
        '| --- | --- |',
        '| Sessions (with timing) | 4 (3) |',
        '| By player count | 1p 3, 2p 1 |',
        '| End cause | base 2, player 1, unfinished 1 |',
        '| Median end round | 10 |',
        '| Median session minutes | 108.0 |',
        '| Median minutes per round | 8.0 |',
        '| Against the estimate (8.5 min) | 0.94x: on the estimate (8-9) |',
        '',
        '| File | Players | Rounds | End | Minutes | Minutes per round | Build | Rule changes |',
        '| --- | --- | --- | --- | --- | --- | --- | --- |',
        '| s0.json | 1 | 10 | base | 70.0 | 7.0 | - | - |',
        '| s1.json | 2 | 12 | player | 108.0 | 9.0 | - | - |',
        '| s2.json | 1 | 14 | base | 112.0 | 8.0 | - | - |',
        '| s3.json | 1 | 9 | unfinished | - | - | - | - |',
        '',
        '## Where the time went',
        '',
        timingReport(files),
      ].join('\n'),
    )
  })

  it('lists player counts and end causes in name order', () => {
    const md = playtestReport(
      [run(9, 8, { players: 3, endedBecause: 'player' }), run(9, 8)].map((data, i) => ({
        name: `o${i}.json`,
        data,
      })),
    )
    expect(md).toContain('| By player count | 1p 1, 3p 1 |')
    expect(md).toContain('| End cause | base 1, player 1 |')
  })

  it('names the commit and the rule changes of each run (older files show "-")', () => {
    const files = [
      { name: 'a.json', data: run(10, 7, { commit: 'abc1234', changedKeys: [] }) },
      { name: 'b.json', data: run(10, 7, { commit: 'def5678', changedKeys: ['miniatureLimit'] }) },
      { name: 'c.json', data: run(10, 7) },
      {
        name: 'd.json',
        data: run(10, 7, { commit: 'aaa1111', appVersion: '0.1.0', changedKeys: [] }),
      },
    ]
    const md = playtestReport(files)
    expect(md).toContain('| abc1234 | standard |')
    expect(md).toContain('| def5678 | miniatureLimit |')
    expect(md).toContain('| v0.1.0 aaa1111 | standard |')
    expect(md).toMatch(/\| c\.json .*\| - \| - \|$/m)
  })

  it('says so when there are no sessions yet', () => {
    expect(playtestReport([])).toMatch(/^No sessions yet/)
  })
})
