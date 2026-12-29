import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { defaultConfigMeta } from './configMeta.ts'
import type { ConfigMeta } from './schemas/configMeta.ts'
import type { GameConfig } from './schemas/config.ts'
import { defaultContent } from './content.ts'
import {
  citedRows,
  combatModelLine,
  combatModelNote,
  decidedDate,
  decidedTitle,
  decisionsMarkdown,
  flagSettings,
  openQuestions,
  parseQuestions,
  parseUserCalls,
  type QuestionRow,
  readingRuleText,
  recentDecisionGroups,
  recentDecisions,
  settingsCombatModel,
  settingValueText,
  SPEC_V2_LINE,
  splitReading,
  statusLabel,
  unlistedSettingText,
} from './decisions.ts'
import { decidedRulings } from './rulings.ts'
import { RulingsFileSchema } from './schemas/rulings.ts'
import { milestoneIds, milestoneLabel, milestoneOutOfReach } from './ruleText.ts'

const root = new URL('../../../', import.meta.url)
const questionsMd = fs.readFileSync(new URL('OPEN-QUESTIONS.md', root), 'utf-8')
const config = defaultContent.config

describe('decisions', () => {
  it('reads every row of the open-questions table', () => {
    const rows = parseQuestions(questionsMd)
    expect(rows.map((r) => r.number)).toEqual(rows.map((_, i) => i + 1))
    expect(rows.length).toBeGreaterThanOrEqual(54)
    expect(rows[0]).toMatchObject({
      number: 1,
      rule: '10.4, Table 1',
      status: 'decided 2026-10-02',
    })
  })

  it('keeps only rows not yet settled, in number order', () => {
    const open = openQuestions(parseQuestions(questionsMd))
    const numbers = open.map((r) => r.number)
    expect(numbers).toEqual([...numbers].sort((a, b) => a - b))
    expect(open.some((r) => r.status.includes('pending-spec'))).toBe(true)
    expect(open.some((r) => r.status === 'decided 2026-10-02')).toBe(false)
    // A decided row with a proposed detail stays open.
    expect(open.some((r) => r.number === 9)).toBe(true)
  })

  it('words a setting value as /config does: phrases, placeholders, on/off, numbers', () => {
    const v = (path: string, json: string) => settingValueText(path, json, defaultConfigMeta)
    expect(v('rulings.buildLevels', '"levelled"')).toBe('Levelled')
    expect(v('rulings.buildLevels', '"any"')).toBe('Any tier')
    expect(v('clock.forcedRevealEvery', 'empty')).toBe('off')
    expect(v('rulings.enemiesPerHex', '1')).toBe('1')
    expect(v('rulings.enemiesPerHex', 'true')).toBe('on')
    expect(v('player.starterSkills', '["a","b"]')).toBe('a list on the Config page')
  })

  it('resolves flag keys by exact path or unique suffix, and marks a differing value', () => {
    const [exact] = flagSettings('`rulings.enemiesPerHex: 1`', config)
    expect(exact).toMatchObject({
      path: 'rulings.enemiesPerHex',
      named: '1',
      current: '1',
      differs: false,
    })
    const [suffix] = flagSettings('`blockedPathRule: "next-target"`', config)
    expect(suffix?.path).toBe('rulings.blockedPathRule')
    const [differs] = flagSettings('`combat.maxRolls: 99`', config)
    expect(differs?.differs).toBe(true)
    expect(flagSettings('(engine, `moveCost`)', config)).toEqual([])
    const [unknown] = flagSettings('`milestones.nope: 10`', config)
    expect(unknown).toMatchObject({ path: null, current: null, differs: false })
    // An option that is off (null) reads as "empty", and matches a row that names null.
    const [off] = flagSettings('`clock.forcedRevealEvery: null`', config)
    expect(off).toMatchObject({ named: 'empty', current: 'empty', differs: false })
    // "(future ...)" notes name no setting.
    expect(flagSettings('`structureDamage: "v1"` (future `"grunt-die"`)', config)).toHaveLength(1)
    // "(experiment: ...)" notes list the option's other values, not config fields.
    const calendar = flagSettings(
      '`calendar.system: "off"` (experiment: `threat-dice`, `sundial`, `notoriety`)',
      config,
    )
    expect(calendar).toHaveLength(1)
    expect(calendar[0]).toMatchObject({ key: 'calendar.system', path: 'calendar.system' })
    // A setting after the note still counts.
    const range = flagSettings('`spawn.nodeRange: null` (experiment: 4), `miniatureLimit`', config)
    expect(range.map((s) => s.key)).toEqual(['spawn.nodeRange', 'miniatureLimit'])
  })

  it('labels each status in plain words, with no dates or phase numbers', () => {
    expect(statusLabel('pending-spec 2026-10-04 (Skill design)')).toBe(
      'Waiting for the designer to write the rule (Skill design).',
    )
    expect(statusLabel('pending-spec 2026-10-04 (experiment: phase 21)')).toBe(
      'Waiting for the designer to write the rule.',
    )
    expect(statusLabel('pending-spec (2026-10-04: keep the v1 reading)')).toBe(
      'Waiting for the designer to write the rule (keep the v1 reading).',
    )
    expect(statusLabel('proposed 2026-10-04 (engine: phase 21, shipped)')).toBe(
      "Proposed, waiting for the designer's answer. The game plays this reading now.",
    )
    expect(statusLabel('proposed 2026-10-05 (structural; option measured in phase 22)')).toBe(
      "Proposed, waiting for the designer's answer. It is an option, off by default.",
    )
    for (const q of openQuestions(parseQuestions(questionsMd)))
      expect(statusLabel(q.status)).not.toMatch(
        /\d{4}-|phase|structural|engine|pending-spec|ruling \d/,
      )
  })

  it('reads needs-user-call checks', () => {
    const calls = parseUserCalls(
      '- [x] done\n- [needs-user-call] **Run the playtests (phase 16).** The kit is ready.\n',
    )
    expect(calls).toEqual([{ title: 'Run the playtests (phase 16).', body: 'The kit is ready.' }])
  })

  it('leaves repo housekeeping off the public checks', () => {
    const calls = parseUserCalls(
      [
        '- [needs-user-call] **Replace `GH_TOKEN` in `.env`.** GitHub rejects the current token.',
        "- [needs-user-call] **Local keys.** Add them to the main checkout's settings.",
        '- [needs-user-call] [ops] **Sync the spec.** Re-export `spec/`.',
        '- [needs-user-call] **Review the tiles.** Open /tiles.',
      ].join('\n'),
    )
    expect(calls.map((c) => c.title)).toEqual(['Review the tiles.'])
    expect(
      parseUserCalls(fs.readFileSync(new URL('plan/AUDIT.md', root), 'utf-8')),
    ).not.toContainEqual(expect.objectContaining({ body: expect.stringMatching(/\.env|token/i) }))
  })

  it('words the public checks for a visitor: no file names, phase numbers or slash commands', () => {
    for (const c of parseUserCalls(fs.readFileSync(new URL('plan/AUDIT.md', root), 'utf-8'))) {
      const text = `${c.title} ${c.body}`
      expect(text).not.toMatch(/`|\.(md|ts|json|svg)\b|\bphase \d|\/(jot|oversight)\b|pnpm/i)
      expect(text).not.toMatch(/proposed tiles|best before/i)
      expect(text, c.title).not.toMatch(/middle half|top edge|first wave|\bband\b/i)
    }
  })

  it('says the bot batch check in plain sentences', () => {
    const check = parseUserCalls(fs.readFileSync(new URL('plan/AUDIT.md', root), 'utf-8')).find(
      (c) => c.title === 'Bot batch results (2026-10-03).',
    )
    expect(check?.body).toContain(
      'Half the runs end between round 10 and 17. The median is round 14, the top of the expected range (round 8 to 14). No run ends before round 9',
    )
  })

  it('names the Reset button in the Reset check, with no bracketed aside', () => {
    const check = parseUserCalls(fs.readFileSync(new URL('plan/AUDIT.md', root), 'utf-8')).find(
      (c) => c.title === 'Reset /config once (2026-10-09).',
    )
    expect(check?.body).toContain(
      'Choose Reset to the standard rules to get engagements and a move cost of 1. Old configs already send unkept Skills to the draft pool.',
    )
    expect(check?.body).not.toMatch(/\(|applies to old configs anyway/)
  })

  it('names the Play page and the dice area in the real-phone check, with no URL', () => {
    const check = parseUserCalls(fs.readFileSync(new URL('plan/AUDIT.md', root), 'utf-8')).find(
      (c) => c.title === 'Try card drag on a real phone.',
    )
    expect(check?.body).toContain(
      'Open the Play page on a phone, start an engagement and drag a card up onto the dice area. Then swipe the hand sideways.',
    )
    expect(check?.body).not.toMatch(/https?:|\bfelt\b|;/)
  })

  it('names the Tile sheet in the tiles check, with no URL', () => {
    const check = parseUserCalls(fs.readFileSync(new URL('plan/AUDIT.md', root), 'utf-8')).find(
      (c) => c.title === 'Review the 9 tiles',
    )
    expect(check?.body).toContain(
      'on the Tile sheet (2026-10-03). The Play page builds its map from them.',
    )
    expect(check?.body).not.toMatch(/https?:|;/)
  })

  it('names the Tile sheet and this page in the Designer reviews check, with no route path', () => {
    const check = parseUserCalls(fs.readFileSync(new URL('plan/AUDIT.md', root), 'utf-8')).find(
      (c) => c.title === 'Designer reviews (never blocking):',
    )
    expect(check?.body).toContain('the tile layouts on the Tile sheet,')
    expect(check?.body).toContain('Every open reading and check is listed on this page.')
    expect(check?.body).not.toMatch(/(^|\s)\/[a-z]/)
  })

  it('names this page in the Spec v2 design work check, with no route path', () => {
    const check = parseUserCalls(fs.readFileSync(new URL('plan/AUDIT.md', root), 'utf-8')).find(
      (c) => c.title === 'Spec v2 design work (2026-10-04).',
    )
    expect(check?.body).toContain('Each is listed on this page.')
    expect(check?.body).not.toMatch(/(^|\s)\/[a-z]/)
  })

  it('reads the rule-reading rows a check cites', () => {
    expect(
      citedRows('the new tiles (row 57), Build levels (rows 30, 49), Skills (rows 9, 46 and 50)'),
    ).toEqual([9, 30, 46, 49, 50, 57])
    expect(citedRows('Rule readings 63-65 record issues; see reading 4.')).toEqual([4, 63, 64, 65])
    expect(citedRows('Show the Play page to 2 people.')).toEqual([])
  })

  it('a public check cites only rows that exist, and no newly decided row', () => {
    // Checks written before the 2026-10-11 decisions; only the designer edits these items, so
    // they are pinned here. A check may drop a row from this list but never add one.
    const knownStale: Record<string, number[]> = {
      'Spec v2 design work (2026-10-04).': [7, 30, 49, 50, 55],
      'Structural v2 questions (2026-10-05).': [65, 69],
    }
    const rows = parseQuestions(questionsMd)
    const open = new Set(openQuestions(rows).map((r) => r.number))
    for (const c of parseUserCalls(fs.readFileSync(new URL('plan/AUDIT.md', root), 'utf-8'))) {
      const cited = citedRows(`${c.title} ${c.body}`)
      for (const n of cited)
        expect(
          rows.map((r) => r.number),
          `${c.title} row ${n}`,
        ).toContain(n)
      const decided = cited.filter((n) => !open.has(n))
      expect(knownStale[c.title] ?? [], c.title).toEqual(expect.arrayContaining(decided))
    }
  })

  it('writes both sections', () => {
    const md = decisionsMarkdown(
      parseQuestions(questionsMd),
      [{ title: 'Check.', body: 'Do it.' }],
      config,
      defaultConfigMeta,
    )
    expect(md).toContain('## Rule readings')
    expect(md).toContain('## Checks')
    expect(md).toContain('- **Check.** Do it.')
    expect(md).not.toMatch(/undefined|null/)
  })

  it('Spec v2: the rows whose exchange-only options were removed carry no Combat model tag', () => {
    const rows = parseQuestions(questionsMd)
    const model = (n: number) => {
      const row = rows.find((r) => r.number === n)!
      return settingsCombatModel(flagSettings(row.flag, config), defaultConfigMeta)
    }
    for (const n of [1, 7, 65, 66, 69, 73, 74]) expect(model(n), `row ${n}`).toBeNull()
    expect(combatModelLine(config)).toMatch(
      /^Combat uses engagements by default\. .*"Exchanges only"/,
    )
    expect(combatModelLine(config)).toMatch(
      /choose Exchanges on the Play start panel \(one run\) or on the Config page \(every new run\)\.$/,
    )
    const md = decisionsMarkdown(rows, [], config, defaultConfigMeta)
    expect(md).not.toMatch(/\[Exchanges only\]$/m)
  })

  it('records the Spec v2 rulings as decided rows (phase 41)', () => {
    const rows = parseQuestions(questionsMd)
    const row = (n: number) => rows.find((r) => r.number === n)!
    for (const n of [7, 30, 49, 50, 55, 59, 60, 65, 69, 73, 74])
      expect(row(n).status, `row ${n}`).toMatch(/^decided 2026-10-11 \(Spec v2, ruling/)
    for (const [n, flag] of [
      [76, 'combat.moveCostNextToEnemy'],
      [77, 'draft.unpicked'],
    ] as const) {
      expect(row(n).status).toBe('decided 2026-10-09')
      const [setting] = flagSettings(row(n).flag, config)
      expect(setting).toMatchObject({ path: flag, differs: false })
    }
  })

  it('Spec v2: row 59 gives its reason in plain words, not an internal walkthrough (critique pass 62)', () => {
    const row = parseQuestions(questionsMd).find((r) => r.number === 59)!
    expect(`${row.question} ${row.reading}`).not.toMatch(/walkthrough/i)
    expect(row.reading).toContain('so that gathering nodes stay scarce')
  })

  it('rows 56, 69 and 73 name the defenses, not "structure" (critique pass 62)', () => {
    const rows = parseQuestions(questionsMd)
    for (const n of [56, 69, 73]) {
      const { question, reading } = rows.find((r) => r.number === n)!
      expect(`${question} ${reading}`, `row ${n}`).not.toMatch(/structure/i)
    }
    expect(rows.find((r) => r.number === 56)!.reading).not.toMatch(/distance \+ 2/)
  })

  it('Spec v2: rows 73 and 74 print no config key, repo path or attack phase (critique pass 62)', () => {
    const rows = parseQuestions(questionsMd)
    for (const n of [73, 74]) {
      const { reading } = rows.find((r) => r.number === n)!
      expect(reading, `row ${n}`).not.toMatch(/`rulings\.|docs\/|enemy attack phase|7\.11 check/)
    }
    const row74 = rows.find((r) => r.number === 74)!.reading
    expect(row74).toContain('**Spec v2:** both options are removed (rows 65 and 69).')
    // One answer (critique pass 90): "exchanges only" read as if Exchanges kept both options.
    expect(splitReading(row74).reading).toBe('')
    expect(row74).not.toMatch(/exchanges only/i)
  })

  it('Spec v2: rows 65 and 69 cite in their Rule column each section their written-rules line cites (critique pass 90)', () => {
    const rows = parseQuestions(questionsMd)
    for (const [n, section] of [
      [65, '9.5'],
      [69, '7.8 step 2'],
    ] as const) {
      const { rule, reading } = rows.find((r) => r.number === n)!
      const spec = reading.split('**Spec v2:**')[1]!
      const cited = [...spec.matchAll(/\((\d+(?:\.\d+)?(?: step \d+)?)\)/g)].map((m) => m[1]!)
      expect(cited, `row ${n}`).toEqual([section])
      expect(readingRuleText(rule), `row ${n}`).toMatch(
        new RegExp(`^rule ${section.replace('.', '\\.')}\\b`),
      )
    }
    expect(rows.find((r) => r.number === 65)!.rule).not.toMatch(/7\.8 step 8/)
  })

  it('names a page by its name, never by its URL path, in every question and reading (audit 2026-12-01)', () => {
    const path = /(^|[\s("])\/(config|play|tiles|decisions|debug|credits|summary)\b/
    for (const { number, question, reading } of parseQuestions(questionsMd)) {
      expect(question, `row ${number} question`).not.toMatch(path)
      expect(reading, `row ${number} reading`).not.toMatch(path)
    }
  })

  it('an open proposal with an experiment value names that value, not a placeholder N (critique pass 78)', () => {
    const open = openQuestions(parseQuestions(questionsMd))
    const withValue = open.filter((r) => /\(experiment: \d+\)/.test(r.flag))
    expect(withValue.map((r) => r.number)).toEqual(expect.arrayContaining([63, 64, 70]))
    for (const { number, reading } of open)
      expect(reading, `row ${number} reading`).not.toMatch(/\bN (rounds?|hexes)\b/)
    const reading = (n: number) => open.find((r) => r.number === n)?.reading ?? ''
    expect(reading(63)).toContain('in the last 3 rounds')
    expect(reading(64)).toContain('every 4 rounds')
    expect(reading(70)).toContain('within 4 hexes')
  })

  it('row 70 names the grunt nearest the base and any hex of the Base tile, as rule 10.5 and /config do (critique pass 78)', () => {
    const reading =
      openQuestions(parseQuestions(questionsMd)).find((r) => r.number === 70)?.reading ?? ''
    expect(reading).toContain('the grunt nearest the base becomes an elite')
    expect(reading).toContain('any hex of the Base tile')
    expect(reading).not.toMatch(/nearest grunt|Base tile hex/)
  })

  it('row 61, not in the written rules, says what rule 3.4 covers instead of citing it bare (critique pass 91)', () => {
    const reading =
      openQuestions(parseQuestions(questionsMd)).find((r) => r.number === 61)?.reading ?? ''
    expect(reading).toContain('the figure stays where it was')
    expect(reading).toContain(
      'Rule 3.4 covers only why the figure stays: a figure cannot enter a lake hex or a mountain hex.',
    )
    expect(reading).not.toContain('(3.4)')
  })

  it('row 67 states the problem under the default rules: 2 upgrades in reach, no starter card leaves (critique pass 65)', () => {
    const { question } = parseQuestions(questionsMd).find((r) => r.number === 67)!
    expect(question).not.toMatch(/10-card minimum|6 upgrades|cost 33/)
    expect(question).toContain(
      'the 2 upgrades a run can buy cost 7 (Shop I 4, Training I 3; row 78',
    )
    expect(question).toContain('no starter card ever leaves the deck')
  })

  it('row 56 splits its statement and question into two sentences (critique pass 93)', () => {
    const { question } = parseQuestions(questionsMd).find((r) => r.number === 56)!
    expect(question).toBe(
      'Enemies prefer a Barricade, a Tower or the base. How much nearer must a player be to draw an enemy instead?',
    )
    expect(question).not.toContain(';')
  })

  it('row 78 opens with the written rules, not "Spec v2 levels" (critique pass 93)', () => {
    const { question } = parseQuestions(questionsMd).find((r) => r.number === 78)!
    expect(
      question.startsWith(
        'In the written rules each Build card has a level, and every Build card is Build I',
      ),
    ).toBe(true)
    expect(question).not.toContain('Spec v2')
    expect(question).not.toMatch(/\blevels the\b/)
  })

  it('row 9 asks how many Skills a player can hold (critique pass 93)', () => {
    const { question } = parseQuestions(questionsMd).find((r) => r.number === 9)!
    expect(question).toBe('How many Skills can a player hold?')
  })

  it('rows 67 and 70 say what happens in plain words, not "spills" or "dead" (critique pass 92)', () => {
    const rows = parseQuestions(questionsMd)
    const { question } = rows.find((r) => r.number === 67)!
    expect(question).toContain(
      'When every node is spent, the 4 starter Gather cards do nothing in Prepare',
    )
    expect(question).not.toMatch(/\bdead\b/)
    const { reading } = rows.find((r) => r.number === 70)!
    expect(reading).toContain('each is placed on the nearest empty hex')
    expect(reading).not.toMatch(/\bspills?\b/)
  })

  it('Spec v2: row 49 gives the current Build rule in tiers only (critique pass 62)', () => {
    const { reading } = parseQuestions(questionsMd).find((r) => r.number === 49)!
    expect(reading).toMatch(/^\*\*Spec v2:\*\* a Build has a tier, /)
    expect(reading).not.toMatch(/Before Spec v2|level I|level 1/)
    expect(reading).toMatch(/Architect is a Shop card that builds 2 times/)
  })

  it('Spec v2: rows 65 and 69 open with the removal, not the old proposal (critique pass 62)', () => {
    const rows = parseQuestions(questionsMd)
    for (const n of [65, 69]) {
      const { reading } = rows.find((r) => r.number === n)!
      expect(reading, `row ${n}`).toMatch(/^\*\*Spec v2:\*\* the option is removed\. /)
      expect(reading, `row ${n}`).not.toMatch(/Proposed|Bot report|Recommendation/)
    }
  })

  it('reads the date of a decided status only', () => {
    expect(decidedDate('decided 2026-10-09 (default)')).toBe('2026-10-09')
    expect(decidedDate('decided 2026-10-02')).toBe('2026-10-02')
    expect(decidedDate('decided (brief)')).toBeNull()
    expect(decidedDate('superseded 2026-10-04 (core loop v2)')).toBeNull()
    expect(decidedDate('proposed 2026-10-11')).toBeNull()
  })

  it('lists recent decisions newest first, from the newest decision dates', () => {
    const row = (number: number, status: string) => ({
      number,
      rule: '1',
      question: `Q${number}.`,
      reading: `R${number}`,
      flag: '(engine)',
      status,
    })
    const rows = [
      row(1, 'decided 2026-09-01'),
      row(2, 'decided 2026-10-04'),
      row(3, 'superseded 2026-10-09'),
      row(4, 'decided 2026-10-09'),
      row(5, 'decided (brief)'),
      row(6, 'proposed 2026-10-11'),
      row(7, 'decided 2026-10-09 (default)'),
    ]
    expect(recentDecisions(rows).map((r) => r.number)).toEqual([4, 7, 2])
    expect(recentDecisions(rows, 1).map((r) => r.number)).toEqual([4, 7])
    expect(recentDecisions(rows, 3).map((r) => r.number)).toEqual([4, 7, 2, 1])
    expect(recentDecisions([])).toEqual([])
    const md = decisionsMarkdown(rows, [], config, defaultConfigMeta, new Map())
    expect(md).toContain('## Decided recently')
    expect(md).toContain(
      '### Decided on 2026-10-09\n\n- **4. Q4** (rule 1) R4\n- **7. Q7** (rule 1) R7',
    )
    expect(md.indexOf('### Decided on 2026-10-09')).toBeLessThan(
      md.indexOf('### Decided on 2026-10-04'),
    )
    expect(recentDecisionGroups(rows, 3)).toEqual([
      { date: '2026-10-09', rows: [rows[3], rows[6]] },
      { date: '2026-10-04', rows: [rows[1]] },
      { date: '2026-09-01', rows: [rows[0]] },
    ])
    expect(recentDecisionGroups([])).toEqual([])
    expect(md.indexOf('## Decided recently')).toBeLessThan(md.indexOf('## Checks'))
  })

  it('leads a decided item with its one-line ruling and puts the question below (critique pass 73)', () => {
    const rows = parseQuestions(
      [
        '| 1 | 6.9 | What does it cost? | **1.** As written. | `x: 1` | decided 2026-10-09 |',
        '| 2 | 6.9 | Topic with no ruling. | **Yes.** | `x: 1` | decided 2026-10-09 |',
      ].join('\n'),
    )
    const rulings = new Map([[1, 'It costs 1']])
    expect(decidedTitle(rows[0]!, rulings)).toEqual({ text: 'It costs 1', ruled: true })
    // A row with no ruling keeps its question, without the final full stop.
    expect(decidedTitle(rows[1]!, rulings)).toEqual({ text: 'Topic with no ruling', ruled: false })
    const md = decisionsMarkdown(rows, [], config, defaultConfigMeta, rulings)
    expect(md).toContain(
      '- **1. It costs 1** (rule 6.9) **1.** As written.\n  - Question: What does it cost?\n- **2. Topic with no ruling** (rule 6.9) **Yes.**\n',
    )
  })

  it('has a ruling for each row decided recently, and only for decided rows', () => {
    const rows = parseQuestions(questionsMd)
    const open = new Set(openQuestions(rows).map((r) => r.number))
    for (const n of decidedRulings.keys()) {
      const row = rows.find((r) => r.number === n)
      expect(row?.status, `row ${n}`).toMatch(/^decided/)
      expect(open.has(n), `row ${n}`).toBe(false)
    }
    for (const n of [7, 30, 49, 50, 55, 59, 60, 65, 69, 72, 73, 74, 75, 76, 77])
      expect(decidedRulings.has(n), `row ${n}`).toBe(true)
    expect(decidedRulings.get(76)).toBe('A step next to an enemy costs 1, like any step')
    // Each "option is gone" heading names the option, and row 74 names the rows it rules on
    // (critique pass 90).
    for (const n of [65, 69, 74])
      expect(decidedRulings.get(n), `row ${n}`).not.toMatch(/^(The option|Neither)\b/)
    expect(decidedRulings.get(69)).toMatch(/^The every-adjacent-enemy option is gone: /)
    expect(decidedRulings.get(74)).toMatch(/^Rows 65 and 69 do not apply to engagements: /)
    expect(RulingsFileSchema.safeParse([{ row: 1, ruling: 'Ends with a stop.' }]).success).toBe(
      false,
    )
    expect(
      RulingsFileSchema.safeParse([
        { row: 1, ruling: 'A' },
        { row: 1, ruling: 'B' },
      ]).success,
    ).toBe(false)
  })

  it('splits off the note on what Spec v2 changed and prints it on its own line', () => {
    expect(splitReading('**Yes.** Old text. **Spec v2:** new text (7.8).')).toEqual({
      reading: '**Yes.** Old text.',
      specV2: 'new text (7.8).',
    })
    expect(splitReading('**Yes.** No note.')).toEqual({
      reading: '**Yes.** No note.',
      specV2: null,
    })
    const rows = parseQuestions(
      '| 1 | 7.11 | Q1 | Old reading. **Spec v2:** new reading. | (removed in Spec v2) | decided 2026-10-11 |',
    )
    const md = decisionsMarkdown(rows, [], config, defaultConfigMeta, new Map())
    expect(md).toContain(
      '- **1. Q1** (rule 7.11) Old reading.\n  - Now in the written rules: new reading.',
    )
    // A cell with only the Spec v2 note prints no empty reading (critique pass 17).
    const onlyV2 = parseQuestions(
      '| 2 | 7.11 | Q2 | **Spec v2:** new reading. | (removed in Spec v2) | decided 2026-10-11 |',
    )
    expect(decisionsMarkdown(onlyV2, [], config, defaultConfigMeta, new Map())).toContain(
      '- **2. Q2** (rule 7.11)\n  - Now in the written rules: new reading.',
    )
  })

  it('gives each decided row Spec v2 changed a Spec v2 note (critique pass 15 and 16)', () => {
    const rows = parseQuestions(questionsMd)
    const note = (n: number) => splitReading(rows.find((r) => r.number === n)?.reading ?? '').specV2
    for (const n of [7, 55, 65, 69, 72, 74, 75, 49]) expect(note(n), `row ${n}`).not.toBeNull()
    // A decided row says what the game plays, not what is still to write (critique pass 38).
    for (const r of rows.filter((q) => q.status.startsWith('decided')))
      expect(r.reading, `row ${r.number}`).not.toMatch(
        /To write into Spec v2|Current engine: yes, each Build/,
      )
    // Each row whose setting Spec v2 removed says so in its note.
    for (const r of rows.filter(
      (q) => q.flag.startsWith('(removed in Spec v2') && q.status.startsWith('decided'),
    ))
      expect(splitReading(r.reading).specV2, `row ${r.number}`).not.toBeNull()
    expect(note(55)).toContain('currency')
    // Row 55 opens with the written rule, not the older materials-only loss (critique pass 59).
    const row55 = rows.find((r) => r.number === 55)!
    expect(splitReading(row55.reading).reading).toBe('')
    expect(row55.reading).not.toMatch(/materials they carried are lost/)
    expect(row55.question).not.toContain('next round start')
    // Row 72 opens with the written rule, not the playtest note or a repo path (critique pass 59).
    const row72 = rows.find((r) => r.number === 72)!
    expect(splitReading(row72.reading).reading).toBe('')
    expect(row72.reading).not.toMatch(/Playtest build|docs\/design|enemy attack phase/)
    // Row 72 is written in full sentences, not clauses joined by semicolons (critique pass 90).
    expect(row72.reading).not.toContain(';')
    expect(row72.reading).toContain('Combat ends with a siege step.')
    // Row 12 says which heals are Skills and gives no undefined N (critique pass 59).
    const row12 = rows.find((r) => r.number === 12)!
    expect(row12.question).toContain('the Mend, Renewal and Purify Skills and the Rest card')
    expect(row12.reading).not.toMatch(/within N hexes/)
    // Row 7 gives only the Spec v2 siege reading, not the v1 one (critique pass 17).
    expect(rows.find((r) => r.number === 7)?.reading).not.toMatch(/v1 reading|elite 6 dice/)
    expect(rows.find((r) => r.number === 75)?.reading).not.toContain('stays an option')
    // Row 17 says how the steps grow and prints no config key (critique pass 17).
    const row17 = rows.find((r) => r.number === 17)?.reading ?? ''
    expect(row17).toContain('each step grows by 3 (level 2 at 3, 3 at 9, 4 at 18, 5 at 30)')
    expect(row17).toContain('now the default')
    expect(row17).not.toMatch(/steps of \d|eliteBonus/)
  })

  it('notes a field the engine reads under one Combat model', () => {
    expect(combatModelNote('exchange', 'exchange')).toBe('Exchanges only.')
    expect(combatModelNote('exchange', 'engage')).toBe(
      'Exchanges only. Combat is set to Engagements, so changing it changes nothing.',
    )
    expect(combatModelNote('engage', 'exchange')).toBe(
      'Engagements only. Combat is set to Exchanges, so changing it changes nothing.',
    )
  })

  it('keeps design-document names out of a heading tag (critique pass 72)', () => {
    expect(readingRuleText('16, core loop v2')).toBe('rule 16')
    expect(readingRuleText('7.11, 7.12, Combat v3 (siege)')).toBe('rule 7.11, 7.12')
    expect(readingRuleText('7.7-7.13, Combat v3')).toBe('rule 7.7-7.13')
    for (const { rule } of parseQuestions(questionsMd)) {
      const tag = readingRuleText(rule)
      expect(tag, rule).not.toMatch(/core loop|engagements|Combat v3/i)
    }
  })

  it('asks readings 64, 68, 70 and 73 in 20 words or fewer, with no row link (critique pass 72)', () => {
    const rows = parseQuestions(questionsMd)
    for (const n of [64, 68, 70, 73]) {
      const { question } = rows.find((r) => r.number === n)!
      expect(question.split(/\s+/).length, `row ${n}`).toBeLessThanOrEqual(20)
      expect(question, `row ${n}`).not.toMatch(/\(|row \d/)
    }
  })

  it('words a rule tag and a content-file setting for a visitor (critique pass 20)', () => {
    expect(readingRuleText('Core loop v2')).toBe('not in the written rules')
    expect(readingRuleText('Core loop v2, physical edition')).toBe(
      'not in the written rules, physical edition',
    )
    expect(readingRuleText('10.3, core loop v2')).toBe('rule 10.3')
    expect(readingRuleText('Table 3, 6.7')).toBe('rule Table 3, 6.7')
    expect(readingRuleText('6.7, Table 8, row 20')).toBe('rule 6.7, Table 8')
    expect(readingRuleText('11.9, row 9')).toBe('rule 11.9')
    expect(unlistedSettingText('tiles.json')).toBe('Set in the map tiles, not on the Config page')
    expect(unlistedSettingText('other.json')).toBe(
      'Set in the game content, not on the Config page',
    )
    expect(unlistedSettingText('miniatureLimit')).toBe('miniatureLimit: no config field')
  })

  it('names every milestone the default rules put out of reach in an open reading (critique pass 24)', () => {
    const open = openQuestions(parseQuestions(questionsMd))
    const blocked = milestoneIds(config.milestones)
      .filter((id) => milestoneOutOfReach(id, config, defaultContent) !== null)
      .map((id) => milestoneLabel(id, config.milestones, defaultContent))
    expect(blocked).toEqual(['Fire Arcane Rain', 'Buy 3 base upgrades', 'Reveal 10 tiles'])
    for (const label of blocked) {
      expect(open.some((r) => r.question.includes(`"${label}"`))).toBe(true)
    }
    const row78 = open.find((r) => r.number === 78)?.question ?? ''
    expect(row78).toContain('"Fire Arcane Rain"')
  })

  it('row 78 names the third out-of-reach milestone and points to row 4 (critique pass 70)', () => {
    const open = openQuestions(parseQuestions(questionsMd))
    const row78 = open.find((r) => r.number === 78)?.question ?? ''
    const label = milestoneLabel('reveal-tiles', config.milestones, defaultContent)
    expect(row78).toContain(`The third out-of-reach milestone, "${label}", is row 4.`)
    expect(open.some((r) => r.number === 4)).toBe(true)
  })

  it('words row 4 as /play and /config word its milestone: out of reach (critique pass 24)', () => {
    const open = openQuestions(parseQuestions(questionsMd))
    const label = milestoneLabel('reveal-tiles', config.milestones, defaultContent)
    const reason = milestoneOutOfReach('reveal-tiles', config, defaultContent)
    const row4 = open.find((r) => r.number === 4)?.question ?? ''
    expect(row4).toBe(`"${label}" is ${reason}.`)
    expect(row4).not.toMatch(/unreachable|non-base/)
  })
})

describe('decisions edges that survived mutation (audit pass 730)', () => {
  const row = (number: number, status: string, extra: Partial<QuestionRow> = {}): QuestionRow => ({
    number,
    rule: '1.1',
    question: `Q${number}.`,
    reading: '',
    flag: '',
    status,
    ...extra,
  })
  // A hand-built config: an exact path that is also a longer path's suffix, a name that only
  // ends a key, an array field, a string field and a long value.
  const cfg = {
    a: { b: 1 },
    c: { a: { b: 2 } },
    x: { perHex: 1 },
    list: [1, 2],
    s: 'v',
    long: { v: 'x'.repeat(50) },
    combat: { model: 'engage' },
  } as unknown as GameConfig
  const meta: ConfigMeta = {
    f: { label: 'F' },
    sel: { label: 'S', options: { a: 'Alpha (default)' } },
    p1: { label: 'P1', combatModel: 'engage' },
    p2: { label: 'P2', combatModel: 'exchange' },
    'long.v': { label: 'L', combatModel: 'exchange' },
  }

  it('reads table lines only, numbered from 1, with missing cells empty', () => {
    const md = [
      '3 | 1.1 | Q | R | F | proposed',
      '| 0 | 1.1 | Q | R | F | proposed |',
      '| 6 |',
    ].join('\n')
    expect(parseQuestions(md)).toEqual([
      { number: 6, rule: '', question: '', reading: '', flag: '', status: '' },
    ])
  })

  it('keeps every Spec v2 note when a reading has two', () => {
    expect(splitReading('A **Spec v2:** B **Spec v2:** C')).toEqual({ reading: 'A', specV2: 'B C' })
  })

  it('sorts open rows by number whatever the file order', () => {
    const open = openQuestions([row(3, 'proposed'), row(1, 'pending-spec')])
    expect(open.map((r) => r.number)).toEqual([1, 3])
  })

  it('reads a decision date only at the start of the status', () => {
    expect(decidedDate('superseded; decided 2026-10-01')).toBeNull()
  })

  it('leaves a partly open row out of recent decisions and orders a date by number', () => {
    const rows = [
      row(2, 'decided 2026-10-09'),
      row(1, 'decided 2026-10-09'),
      row(3, 'decided 2026-10-09; part pending-spec'),
    ]
    expect(recentDecisions(rows).map((r) => r.number)).toEqual([1, 2])
  })

  it('drops build notes from a status and says when the reading plays', () => {
    const asks = "Proposed, waiting for the designer's answer."
    expect(statusLabel('proposed (experiment: threat dice)')).toBe(asks)
    expect(statusLabel('proposed (structural)')).toBe(`${asks} It is an option, off by default.`)
    expect(statusLabel('proposed (engine)')).toBe(`${asks} The game plays this reading now.`)
    expect(statusLabel('proposed (phase 21)')).toBe(`${asks} The game plays this reading now.`)
  })

  it('resolves an array field, an exact path, and only a unique whole-key suffix', () => {
    expect(flagSettings('`list: [1,2]`', cfg)[0]).toMatchObject({
      path: 'list',
      named: '[1,2]',
      current: '[1,2]',
      differs: false,
    })
    expect(flagSettings('`a.b`', cfg)[0]?.path).toBe('a.b')
    expect(flagSettings('`b`', cfg)[0]?.path).toBeNull()
    expect(flagSettings('`Hex`', cfg)[0]?.path).toBeNull()
  })

  it('skips a future note and a code span that is not a key, and keeps a colon in a value', () => {
    expect(flagSettings('`a.b: 1` (future `x.perHex: 2`)', cfg).map((s) => s.key)).toEqual(['a.b'])
    expect(flagSettings('`pnpm sim`, `a.b`', cfg).map((s) => s.key)).toEqual(['a.b'])
    expect(flagSettings('`s: "x:y"`', cfg)[0]?.named).toBe('"x:y"')
  })

  it('words an empty field with no placeholder, text that is not JSON, false and an unknown option', () => {
    expect(settingValueText('f', 'empty', meta)).toBe('off')
    expect(settingValueText('f', 'not json', meta)).toBe('not json')
    expect(settingValueText('f', 'false', meta)).toBe('off')
    expect(settingValueText('sel', '"zzz"', meta)).toBe('zzz')
  })

  it("takes the Combat model from a row's first setting", () => {
    const setting = (path: string) => ({
      key: path,
      path,
      named: null,
      current: '1',
      differs: false,
    })
    expect(settingsCombatModel([setting('p1'), setting('p2')], meta)).toBe('engage')
  })

  it('leaves a token and an [OPS] tag off the checks, and reads an indented or untitled line', () => {
    const md = [
      '- [needs-user-call] **Rotate the Token.** It expired.',
      '- [needs-user-call] **Tidy.** [OPS] Move the files.',
      '  - [needs-user-call] **Indented.** Body.',
      '- [needs-user-call] No title here.',
    ].join('\n')
    expect(parseUserCalls(md)).toEqual([
      { title: 'Indented.', body: 'Body.' },
      { title: '', body: 'No title here.' },
    ])
  })

  it('writes the Combat model tag, the Spec v2 line, a long value and an untitled check', () => {
    const q = row(1, 'proposed', {
      rule: '7.8',
      question: 'Q one.',
      reading: 'R **Spec v2:** Now N',
      flag: '`long.v`',
    })
    const md = decisionsMarkdown([q], [{ title: '', body: 'Plain check.' }], cfg, meta, new Map())
    expect(md).toContain(
      [
        '### 1. Q one (rule 7.8) [Exchanges only]',
        '',
        '- Status: proposed',
        '- Reading: R',
        `- ${SPEC_V2_LINE}: Now N`,
        '- Setting: `long.v` = a list or table; see /config',
      ].join('\n'),
    )
    expect(md).toContain('\n- Plain check.\n')
  })
})
