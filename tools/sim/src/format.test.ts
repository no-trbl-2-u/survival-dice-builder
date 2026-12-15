import { describe as suite, expect, it } from 'vitest'
import { CSV_COLUMNS, csvField, describe, toCsv, toJson } from './format.ts'
import { EMPTY_TALLY, type RunResult, type Summary } from './run.ts'

/** A hand-built batch summary; only the fields `describe` prints matter. */
function summary(medianEndRound: number): Summary {
  return {
    runs: 20,
    errors: 1,
    stalled: 2,
    medianEndRound,
    middleHalf: [7, 12],
    minEndRound: 4,
    maxEndRound: 16,
    causes: { base: 18, stalled: 2 },
    milestones: { firstUpgrade: 5 },
    medianLevel: 3,
    levelAt: { '3': 1, '6': 2, '9': 3 },
    capReached: 0,
    medianCapRound: Number.NaN,
    rounds: {},
    totals: { ...EMPTY_TALLY, hits: 40, combats: 200 },
  }
}

suite('describe', () => {
  it('prints the counts, end rounds, causes, level and every tally total', () => {
    const lines = describe(summary(10), [8, 14]).split('\n')
    expect(lines).toEqual([
      'runs 20, errors 1, stalled 2',
      'end round: median 10, middle half 7-12, range 4-16',
      'causes: {"base":18,"stalled":2}',
      'median level 3; milestones: {"firstUpgrade":5}',
      expect.stringMatching(/^play totals: hits 40, cancelled 0, .*, combats 200$/),
      'target band 8-14: inside',
    ])
    for (const key of Object.keys(EMPTY_TALLY)) expect(lines[4]).toContain(`${key} `)
  })

  it('counts both band edges as inside', () => {
    expect(describe(summary(8), [8, 14])).toMatch(/target band 8-14: inside$/)
    expect(describe(summary(14), [8, 14])).toMatch(/target band 8-14: inside$/)
  })

  it('flags a median below or above the band as OUTSIDE', () => {
    expect(describe(summary(7), [8, 14])).toMatch(/target band 8-14: OUTSIDE$/)
    expect(describe(summary(15), [8, 14])).toMatch(/target band 8-14: OUTSIDE$/)
  })
})

suite('toJson', () => {
  it('writes the summary and every run, indented, with a final newline', () => {
    const run = { seed: 3, endRound: 9 } as unknown as RunResult
    const text = toJson(summary(10), [run])
    expect(text.endsWith('}\n')).toBe(true)
    expect(text).toContain('\n  "summary": {')
    const parsed = JSON.parse(text) as { summary: Summary; runs: RunResult[] }
    expect(parsed.runs).toEqual([run])
    expect(parsed.summary.medianEndRound).toBe(10)
    // JSON has no NaN; a batch where no run reached the cap writes null.
    expect(parsed.summary.medianCapRound).toBeNull()
  })
})

suite('toCsv', () => {
  /** A hand-built run: every field differs, so a swapped or missing column shows. */
  const run: RunResult = {
    seed: 7,
    endRound: 12,
    cause: 'error',
    error: 'bad move, "q"\nat round 12',
    baseHealth: 3,
    baseCurve: [10, 8, 3],
    enemyCurve: [0, 2, 5],
    levelCurve: [1, 1, 2],
    capReachedRound: 9,
    level: 2,
    skills: ['strike', 'mend'],
    milestones: ['firstUpgrade', 'survive5'],
    actions: 140,
    tally: { ...EMPTY_TALLY, hits: 4, combats: 6 },
  }

  it('writes the header, then 1 line per run in column order, with a final newline', () => {
    const text = toCsv([
      run,
      { ...run, seed: 8, error: null, cause: 'base', capReachedRound: null },
    ])
    expect(text.endsWith('\n')).toBe(true)
    const tally = Object.keys(EMPTY_TALLY)
    expect(CSV_COLUMNS).toEqual([
      'seed',
      'endRound',
      'cause',
      'baseHealth',
      'level',
      'actions',
      'skills',
      'milestones',
      'baseCurve',
      'enemyCurve',
      'levelCurve',
      'capReachedRound',
      'error',
      ...tally,
    ])
    const counts = tally.map((k) => (k === 'hits' ? '4' : k === 'combats' ? '6' : '0'))
    const front = '12,3,2,140,strike|mend,firstUpgrade|survive5,10|8|3,0|2|5,1|1|2'
    expect(text).toBe(
      [
        CSV_COLUMNS.join(','),
        // The error holds a comma, a quote and a line break, so it is quoted.
        `7,${front.replace('12,', '12,error,')},9,"bad move, ""q""\nat round 12",${counts.join(',')}`,
        // No cap round and no error write empty fields.
        `8,${front.replace('12,', '12,base,')},,,${counts.join(',')}`,
        '',
      ].join('\n'),
    )
  })

  it('quotes a field with a line break or carriage return', () => {
    expect(csvField('a\nb')).toBe('"a\nb"')
    expect(csvField('a\rb')).toBe('"a\rb"')
  })
})
