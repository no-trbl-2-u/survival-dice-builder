import { describe, expect, it } from 'vitest'
import { defaultContent } from './content.ts'
import type { QuestionRow } from './decisions.ts'
import {
  parseSpec,
  plainRuleText,
  rowsFor,
  rulesAsPlayed,
  rulesAsPlayedMarkdown,
} from './rulesAsPlayed.ts'

const config = defaultContent.config

const spec = [
  '# Rules',
  '## 6 Prepare phase',
  '6.1 Draw 5 cards from your deck.',
  '6.10 Deleted in Spec v2: the skirmish. **[v2]**',
  '## 8 Experience and levels',
  '8.5 Level 2 needs 3 experience. **[v2]** **[v2 open: the step stays a configuration option.]**',
  '## 9 Enemies',
  '9.3 An enemy moves toward the nearest structure.',
  '9.7 An enemy can only enter an empty hex.',
].join('\n')

const row = (
  number: number,
  rule: string,
  status: string,
  reading = `reading ${number}`,
): QuestionRow => ({
  number,
  rule,
  question: '',
  reading,
  flag: '',
  status,
})

describe('parseSpec', () => {
  it('reads section headings and numbered rule lines', () => {
    const { sections, rules } = parseSpec(spec)
    expect(sections.map((s) => s.number)).toEqual(['6', '8', '9'])
    expect(rules.map((r) => `${r.section}:${r.id}`)).toEqual([
      '6:6.1',
      '6:6.10',
      '8:8.5',
      '9:9.3',
      '9:9.7',
    ])
  })

  it('plainRuleText drops the review markers', () => {
    expect(plainRuleText('Level 2 needs 3. **[v2]** **[v2 open: later.]**')).toBe(
      'Level 2 needs 3.',
    )
  })
})

describe('rowsFor', () => {
  it('matches single ids and ranges, ignoring step and tag notes', () => {
    const rows = [
      row(1, '9.3–9.4', 'decided'),
      row(2, '7.7-7.13, Combat v3', 'decided'),
      row(3, '7.8 step 5', 'decided'),
    ]
    expect(rowsFor('9.3', rows).map((r) => r.number)).toEqual([1])
    expect(rowsFor('7.10', rows).map((r) => r.number)).toEqual([2])
    expect(rowsFor('7.8', rows).map((r) => r.number)).toEqual([2, 3])
    expect(rowsFor('9.5', rows)).toEqual([])
  })
})

describe('rulesAsPlayed (Spec v2)', () => {
  const { rules } = parseSpec(spec)
  const rows = [
    row(10, '9.3', 'proposed 2026-10-04'),
    row(11, '9.7', 'proposed 2026-10-13'),
    row(12, '6.1', 'decided 2026-10-13'),
  ]
  const by = (played: ReturnType<typeof rulesAsPlayed>, id: string) =>
    played.find((p) => p.rule.id === id)

  it('with the default config: deleted, open notes, rows since sign-off, and same', () => {
    const played = rulesAsPlayed(rules, rows, config, config)
    expect(by(played, '6.10')?.status).toBe('deleted')
    expect(by(played, '8.5')).toMatchObject({ status: 'open', source: 'Spec v2' })
    expect(by(played, '8.5')?.asPlayed).toContain('the step stays a configuration option')
    expect(by(played, '9.7')).toMatchObject({ status: 'open', source: 'row 11' })
    expect(by(played, '9.3')?.status).toBe('same')
    expect(by(played, '6.1')?.status).toBe('same')
  })

  it('a config field that differs from the default marks the rules it sets as changed', () => {
    const steps = { ...config, experience: { ...config.experience, firstStep: 5 } }
    const played = rulesAsPlayed(rules, rows, steps, config)
    expect(by(played, '8.5')).toMatchObject({
      status: 'changed',
      source: '`experience.firstStep`',
    })
    expect(by(played, '8.5')?.asPlayed).toContain('5 (Spec v2: 3)')
  })
})

describe('rulesAsPlayedMarkdown', () => {
  it('writes a counted summary and one table per section', () => {
    const md = rulesAsPlayedMarkdown(spec, [], config)
    expect(md).toContain('- 5 rules: 3 same, 0 changed, 1 deleted, 1 open.')
    expect(md).toContain('## 9 Enemies')
    expect(md).toContain('| 6.1 | Draw 5 cards from your deck. | same | as written |  |')
  })
})

describe('parseSpec edges', () => {
  it('trims headings and rule text, skips rules before any heading and empty titles', () => {
    const md = [
      '1.1 A stray line before any heading.',
      '## 9 Enemies  ',
      '9.3 An enemy moves.  ',
      '## 10 ',
      '9.4 Still in section 9.',
    ].join('\n')
    const { sections, rules } = parseSpec(md)
    expect(sections).toEqual([{ number: '9', title: 'Enemies' }])
    expect(rules).toEqual([
      { id: '9.3', section: '9', text: 'An enemy moves.' },
      { id: '9.4', section: '9', text: 'Still in section 9.' },
    ])
  })

  it('reads a spec with Windows line endings the same way', () => {
    expect(parseSpec(spec.split('\n').join('\r\n'))).toEqual(parseSpec(spec))
  })

  it('plainRuleText closes the gaps the markers leave', () => {
    expect(plainRuleText('Move 1  hex. **[v2]** Then stop.')).toBe('Move 1 hex. Then stop.')
  })
})

describe('rowsFor edges', () => {
  it('reads range ends, spaced dashes, semicolons and notes in brackets', () => {
    const rows = [
      row(1, '9.3–9.4', 'decided'),
      row(2, '9.5 – 9.6', 'decided'),
      row(3, '6.1; 9.7', 'decided'),
      row(4, '9.8 (with 9.3)', 'decided'),
      row(5, '7.7-8.9', 'decided'),
    ]
    expect(rowsFor('9.4', rows).map((r) => r.number)).toEqual([1])
    expect(rowsFor('9.6', rows).map((r) => r.number)).toEqual([2])
    expect(rowsFor('9.7', rows).map((r) => r.number)).toEqual([3])
    expect(rowsFor('9.8', rows).map((r) => r.number)).toEqual([4])
    expect(rowsFor('7.8', rows)).toEqual([])
    expect(rowsFor('8.3', rows)).toEqual([])
  })
})

describe('rulesAsPlayed edges', () => {
  const by = (played: ReturnType<typeof rulesAsPlayed>, id: string) =>
    played.find((p) => p.rule.id === id)

  it('counts pending-spec rows and rows filed on the sign-off day as open', () => {
    const { rules } = parseSpec(spec)
    const rows = [row(20, '9.3', 'pending-spec 2026-10-20'), row(21, '6.1', 'proposed 2026-10-12')]
    const played = rulesAsPlayed(rules, rows, config)
    expect(by(played, '9.3')).toMatchObject({ status: 'open', source: 'row 20' })
    expect(by(played, '6.1')).toMatchObject({ status: 'open', source: 'row 21' })
  })

  it('joins two open rows and two changed fields in order', () => {
    const { rules } = parseSpec(spec)
    const rows = [row(11, '9.7', 'proposed 2026-10-13'), row(13, '9.7', 'proposed 2026-11-01')]
    const changed = {
      ...config,
      experience: { ...config.experience, firstStep: 5, stepIncrease: 4 },
    }
    const played = rulesAsPlayed(rules, rows, changed, config)
    expect(by(played, '9.7')).toMatchObject({
      asPlayed: 'Row 11 reading: reading 11 Row 13 reading: reading 13',
      source: 'row 11, row 13',
    })
    expect(by(played, '8.5')).toMatchObject({
      asPlayed: 'Experience for level 2: 5 (Spec v2: 3). Step increase: 4 (Spec v2: 3).',
      source: '`experience.firstStep`, `experience.stepIncrease`',
    })
  })

  it('trims an open note and marks deleted only a rule that starts "Deleted in Spec v2"', () => {
    const { rules } = parseSpec(
      [
        '## 6 Prepare phase',
        '6.2 Draw again. **[v2 open:  later. ]**',
        '6.3 Read "Deleted in Spec v2" in 6.10 as a note.',
      ].join('\n'),
    )
    const played = rulesAsPlayed(rules, [], config)
    expect(by(played, '6.2')?.asPlayed).toBe('The engine plays the rule as written. Open: later.')
    expect(by(played, '6.3')?.status).toBe('same')
  })
})

describe('rulesAsPlayedMarkdown cells', () => {
  it('escapes pipes and closes gaps in a cell', () => {
    const md = rulesAsPlayedMarkdown(
      spec,
      [row(11, '9.7', 'proposed 2026-10-13', 'a | b  c')],
      config,
    )
    expect(md).toContain('| open | Row 11 reading: a \\| b c | row 11 |')
  })
})
