import { describe, expect, it } from 'vitest'
import { EMPTY_TALLY, summarize, type RunResult, type Summary } from './run.ts'
import { parseSet, sweepCells, sweepTable } from './sweep.ts'

const run = (endRound: number): RunResult => ({
  seed: 1,
  endRound,
  cause: 'base',
  error: null,
  baseHealth: 0,
  baseCurve: [],
  enemyCurve: [],
  levelCurve: [],
  capReachedRound: null,
  level: 1,
  skills: [],
  milestones: [],
  actions: 1,
  tally: { ...EMPTY_TALLY, combats: endRound, placements: 3 * endRound, knockouts: 1 },
})

describe('parseSet', () => {
  it('reads a dotted key and typed values', () => {
    expect(parseSet('spawn.rampEvery=2,3,null')).toEqual({
      path: 'spawn.rampEvery',
      values: [2, 3, null],
    })
    expect(parseSet('combat.model=engage,exchange').values).toEqual(['engage', 'exchange'])
  })

  it('rejects a missing key or value', () => {
    expect(() => parseSet('spawn.rampEvery')).toThrow('--set must be key=a,b,c')
    expect(() => parseSet('=2,3')).toThrow('--set must be key=a,b,c')
    expect(() => parseSet('spawn.rampEvery=2,,3')).toThrow('--set must be key=a,b,c')
    expect(() => parseSet('spawn.rampEvery=2, ,3')).toThrow('--set must be key=a,b,c')
  })

  it('trims the key and every value before reading them', () => {
    expect(parseSet(' combat.model = engage , exchange ')).toEqual({
      path: 'combat.model',
      values: ['engage', 'exchange'],
    })
    expect(parseSet('spawn.perSeat= true,false ').values).toEqual([true, false])
  })
})

describe('sweepCells', () => {
  it('is every value x seats x policy, the first set varying slowest', () => {
    const cells = sweepCells(
      [parseSet('spawn.rampEvery=2,3'), parseSet('spawn.perSeat=true,false')],
      [1, 4],
      ['default', 'defender'],
    )
    expect(cells).toHaveLength(2 * 2 * 2 * 2)
    expect(cells[0]).toEqual({
      values: [
        { path: 'spawn.rampEvery', value: 2 },
        { path: 'spawn.perSeat', value: true },
      ],
      seats: 1,
      policy: 'default',
    })
    expect(cells[1]?.policy).toBe('defender')
    expect(cells[2]?.seats).toBe(4)
    expect(cells.at(-1)?.values.map((v) => v.value)).toEqual([3, false])
  })
})

describe('sweepTable', () => {
  it('writes one row per batch with the values, seats, bot, and upkeep per Combat', () => {
    const cells = sweepCells([parseSet('spawn.rampEvery=2,4')], [2], ['defender'])
    const md = sweepTable(
      'rec',
      cells.map((cell, i) => ({ cell, summary: summarize([run(6 + i), run(8 + i)]) })),
    )
    const lines = md.split('\n')
    expect(lines[0]).toBe("Sweep over rec; every count is the total over the batch's runs.")
    expect(lines[2]).toMatch(/^\| `spawn.rampEvery` \| Seats \| Bot \| Runs \| Median end round/)
    expect(lines[2]).toContain('Placements per Combat')
    expect(lines).toHaveLength(4 + 2)
    expect(lines[4]).toBe(
      '| 2 | 2 | defender | 2 | 6 | 6-8 | 0 | 0 | 0 | 0 | 2 | 0 | 3.00 | 0.00 | 0.00 |',
    )
    expect(lines[5]).toMatch(/^\| 4 \| 2 \| defender \| 2 \| 7 \|/)
  })
})

/** A hand-built summary where every field the table reads differs. */
const summary = (over: Partial<Summary>, totals: Partial<Summary['totals']>): Summary => ({
  runs: 9,
  errors: 2,
  stalled: 1,
  medianEndRound: 11,
  middleHalf: [10, 13],
  minEndRound: 8,
  maxEndRound: 15,
  causes: {},
  milestones: {},
  medianLevel: 3,
  levelAt: { '3': 1, '6': 2, '9': 3 },
  capReached: 0,
  medianCapRound: Number.NaN,
  rounds: {},
  totals: {
    ...EMPTY_TALLY,
    hits: 41,
    healthLost: 37,
    knockouts: 5,
    cancelled: 23,
    combats: 8,
    placements: 20,
    spillOvers: 6,
    promotions: 3,
    ...totals,
  },
  ...over,
})

describe('sweepTable, every column', () => {
  it('pins the header, the divider and each row cell by cell', () => {
    const cells = sweepCells(
      [parseSet('combat.model=engage,exchange'), parseSet('spawn.rampEvery=3')],
      [2],
      ['defender'],
    )
    const md = sweepTable('hard.json', [
      { cell: cells[0]!, summary: summary({}, {}) },
      {
        cell: cells[1]!,
        summary: summary(
          { runs: 4, errors: 0, stalled: 3, medianEndRound: 7, middleHalf: [6, 9] },
          { hits: 0, healthLost: 1, knockouts: 0, cancelled: 2, combats: 0 },
        ),
      },
    ])
    expect(md).toBe(
      [
        "Sweep over hard.json; every count is the total over the batch's runs.",
        '',
        '| `combat.model` | `spawn.rampEvery` | Seats | Bot | Runs | Median end round | Middle half | Stalled | Errors | Hits taken | Health lost | Knock-outs | Dice cancelled | Placements per Combat | Spill-overs per Combat | Promotions per Combat |',
        '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
        '| "engage" | 3 | 2 | defender | 9 | 11 | 10-13 | 1 | 2 | 41 | 37 | 5 | 23 | 2.50 | 0.75 | 0.38 |',
        '| "exchange" | 3 | 2 | defender | 4 | 7 | 6-9 | 3 | 0 | 0 | 1 | 0 | 2 | - | - | - |',
      ].join('\n'),
    )
  })

  it('writes a table with no value columns when there are no sets, and no rows when there are no batches', () => {
    const [cell] = sweepCells([], [1], ['default'])
    const lines = sweepTable('rec', [{ cell: cell!, summary: summary({}, {}) }]).split('\n')
    expect(lines[2]).toMatch(/^\| Seats \| Bot \|/)
    expect(lines[4]).toMatch(/^\| 1 \| default \| 9 \|/)
    expect(sweepTable('rec', []).split('\n')).toHaveLength(4)
  })
})
