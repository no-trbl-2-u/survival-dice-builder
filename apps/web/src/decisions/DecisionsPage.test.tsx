import {
  BOTS_TEXT,
  defaultProposals,
  metaFor,
  openQuestions,
  parseQuestions,
  parseUserCalls,
  RECENT_NOTE,
  SPEC_V2_LINE,
} from '@survival/content'
import { render, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import questionsMd from '../../../../OPEN-QUESTIONS.md?raw'
import auditMd from '../../../../plan/AUDIT.md?raw'
import styles from './DecisionsPage.module.css'
import { DecisionsPage } from './DecisionsPage.tsx'
import { repoFileUrl } from './Inline.tsx'

/** Every document in the repository the page may name, as paths from the repository root. */
const repoFiles = new Set(
  Object.keys(
    import.meta.glob('../../../../{*.md,{docs,design,plan,spec}/**/*.{md,csv,html}}'),
  ).map((k) => k.slice('../../../../'.length)),
)

describe('DecisionsPage', () => {
  it('lists open readings with config links, and the checks', () => {
    const { container } = render(<DecisionsPage />)
    const readings = container.querySelectorAll('[data-testid="readings"] > li')
    // Exactly the open rows; the count falls as the designer settles readings.
    expect(readings.length).toBe(openQuestions(parseQuestions(questionsMd)).length)
    expect(readings.length).toBeGreaterThan(0)
    // Row 1 is decided, so it is not listed; pending-spec rows come first.
    expect(container.querySelector('[data-question="1"]')).toBeNull()
    expect(readings[0]?.textContent).toContain('Waiting for the designer to write the rule')
    // Statuses are plain words: no build terms or phase numbers.
    expect(container.querySelector('[data-testid="readings"]')?.textContent).not.toMatch(
      /Status: [^.]*(pending-spec|structural|phase \d)/,
    )
    // Row 7 was settled by Spec v2 (ruling 17), so it is not listed; row 63 is open.
    expect(container.querySelector('[data-question="7"]')).toBeNull()
    expect(container.querySelector('[data-question="63"]')).not.toBeNull()
    const link = container.querySelector('a[href="/config#cfg-clock-forcedRevealEvery"]')
    // The setting reads in plain words: the /config label, linked, and its value.
    expect(link?.textContent).toBe('Forced reveal every')
    expect(link?.parentElement?.textContent).toContain('Forced reveal every: off')
    expect(container.querySelector('[data-testid="readings"]')?.textContent).not.toMatch(
      /Setting: [^.]*(clock\.forcedRevealEvery|a list or table|differs\))/,
    )
    expect(container.querySelectorAll('[data-testid="checks"] > li').length).toBeGreaterThan(3)
    expect(container.textContent).not.toMatch(/undefined|\*\*/)
  })

  it('says its two file links open GitHub, as the other pages do', () => {
    const { container } = render(<DecisionsPage />)
    expect(container.querySelector('p')?.textContent).toContain(
      'The same list is in docs/DECISIONS.md (both on GitHub).',
    )
  })

  it('describes the two bots its measured lines name, as /config does (critique pass 72)', () => {
    const { container } = render(<DecisionsPage />)
    expect(container.textContent).toContain(BOTS_TEXT)
    expect(container.textContent).not.toMatch(/the sim\b/)
  })

  it('says the default Combat model; no open reading is for one model only (Spec v2)', () => {
    const { container } = render(<DecisionsPage />)
    // Critique pass 91: running text writes "engagements" in lower case, as ruling 72 does.
    expect(container.textContent).toContain('Combat uses engagements by default.')
    expect(container.textContent).not.toContain('Engagements by default')
    expect(container.textContent).toContain('Combat is engagements, not exchanges')
    // Spec v2 (ruling 18) removed the exchange-only options of rows 65 and 69.
    expect(container.querySelector('[data-question="65"]')).toBeNull()
    expect(container.querySelector('[data-question="69"]')).toBeNull()
    expect(container.querySelector('[data-testid="combat-model"]')).toBeNull()
  })

  it('shows each proposal with its measured effect and a Try button (phase 39)', () => {
    const { container } = render(<DecisionsPage />)
    const row63 = container.querySelector('[data-question="63"] [data-proposal]')
    expect(row63?.textContent).toContain('Measured with Engagements Combat')
    expect(row63?.textContent).toContain('Recommendation from the bot batches')
    expect(row63?.querySelector('button')?.textContent).toBe('Try Forced reveal on the Play page')
    expect(container.querySelectorAll('[data-proposal]').length).toBe(6)
  })

  it('names the proposal in each Try button, so no two buttons share a name (critique pass 91)', () => {
    const { container } = render(<DecisionsPage />)
    const names = [...container.querySelectorAll('[data-proposal] button')].map(
      (b) => b.textContent,
    )
    expect(names).toEqual(defaultProposals.map((p) => `Try ${p.label} on the Play page`))
    expect(new Set(names).size).toBe(names.length)
  })

  it('states each proposal once: its reading says "Proposed:" and the block does not restate it (critique pass 59)', () => {
    const rows = parseQuestions(questionsMd)
    const { container } = render(<DecisionsPage />)
    for (const proposal of defaultProposals) {
      const reading = rows.find((r) => r.number === proposal.row)?.reading ?? ''
      expect(reading, `row ${proposal.row}`).toContain('Proposed:')
      const block = container.querySelector(`[data-proposal="${proposal.id}"]`)
      expect(block?.textContent, `row ${proposal.row}`).not.toContain('Proposal:')
      expect(block?.textContent, `row ${proposal.row}`).not.toContain(proposal.about)
    }
  })

  it('names each proposal by its /config label (critique pass 97)', () => {
    const rows = parseQuestions(questionsMd)
    for (const proposal of defaultProposals) {
      const reading = rows.find((r) => r.number === proposal.row)?.reading ?? ''
      expect(reading, `row ${proposal.row}`).toContain(`**Proposed: ${proposal.label}**.`)
    }
  })

  it('says which setting value the game uses and which the reading proposes (critique pass 70)', () => {
    const { container } = render(<DecisionsPage />)
    const settings = container.querySelector('[data-question="4"]')?.textContent ?? ''
    expect(settings).toContain('(The game uses 10. This reading proposes 8.)')
    expect(container.textContent).not.toContain('This row names')
  })

  it('names pages, not URL paths, on its buttons (audit pass 264)', () => {
    const { container } = render(<DecisionsPage />)
    const buttons = [...container.querySelectorAll('button')]
    expect(buttons.length).toBeGreaterThan(0)
    for (const b of buttons) expect(b.textContent).not.toMatch(/(^|\s)\/[a-z]/)
  })

  it('gives one recommendation per reading: a reading with a proposal has none of its own (critique passes 26, 56)', () => {
    const rows = parseQuestions(questionsMd)
    expect(defaultProposals.length).toBeGreaterThan(0)
    for (const proposal of defaultProposals) {
      const reading = rows.find((r) => r.number === proposal.row)?.reading ?? ''
      expect(reading, `row ${proposal.row}`).not.toContain('Recommendation')
    }
  })

  it('gives one set of bot numbers per reading: a measured proposal has no older "Bot report" (critique pass 38)', () => {
    const rows = parseQuestions(questionsMd)
    for (const proposal of defaultProposals.filter((p) => p.measured)) {
      const reading = rows.find((r) => r.number === proposal.row)?.reading ?? ''
      expect(reading, `row ${proposal.row}`).not.toMatch(/Bot report/)
    }
  })

  it('lists the readings decided recently, newest first (phase 37)', () => {
    const { container } = render(<DecisionsPage />)
    const recent = [...container.querySelectorAll('[data-testid="recent"] > li')]
    const numbers = recent.map((li) => Number(li.getAttribute('data-decided')))
    // The Spec v2 rulings of 2026-10-11 lead the list, then the changes of 2026-10-09.
    const v2 = [7, 30, 49, 50, 55, 59, 60, 65, 69, 73, 74]
    expect(numbers.slice(0, v2.length).sort((a, b) => a - b)).toEqual(v2)
    expect(numbers.slice(v2.length).sort((a, b) => a - b)).toEqual([72, 75, 76, 77])
    // One subheading per decision date, newest first, rows in number order inside each
    // (critique pass 73): row 72 no longer follows row 74 with no visible break.
    const groups = [...container.querySelectorAll('[data-testid="recent"]')]
    expect(groups.map((g) => g.getAttribute('data-date'))).toEqual(['2026-10-11', '2026-10-09'])
    expect(groups.map((g) => g.previousElementSibling?.textContent)).toEqual([
      'Decided on 2026-10-11',
      'Decided on 2026-10-09',
    ])
    for (const g of groups) {
      const inGroup = [...g.querySelectorAll(':scope > li')].map((li) =>
        Number(li.getAttribute('data-decided')),
      )
      expect(inGroup).toEqual([...inGroup].sort((a, b) => a - b))
    }
    expect(
      [...groups[1]!.querySelectorAll(':scope > li')].map((li) => li.getAttribute('data-decided')),
    ).toEqual(['72', '75', '76', '77'])
    // The date is in the subheading, not repeated in every item heading.
    expect(container.querySelector('[data-decided="76"] h4')?.textContent).not.toContain('decided')
    // Each item leads with its ruling; the question it answered is below (critique pass 73).
    expect(container.querySelector('[data-decided="76"] h4')?.textContent).toBe(
      '76. A step next to an enemy costs 1, like any step (rule 6.9)',
    )
    expect(container.querySelector('[data-decided="76"] [data-testid="asked"]')?.textContent).toBe(
      'Question: What does a step onto a hex next to an enemy cost?',
    )
    for (const li of recent) {
      const n = li.getAttribute('data-decided')
      expect(li.querySelector('h4')?.textContent, `row ${n}`).not.toMatch(/\?/)
      expect(li.querySelector('[data-testid="asked"]'), `row ${n}`).not.toBeNull()
    }
    // Rule 6.9 writes no surcharge, so the cost of 2 is the older rule (critique pass 68).
    const row76 = container.querySelector('[data-decided="76"]')?.textContent ?? ''
    expect(row76).toContain('1, like any step, as in the written rules (6.9).')
    expect(row76).toContain('The older cost of 2 stays an option on the Config page.')
    expect(row76).not.toContain('written surcharge')
    // Spec v2 Table 2 puts Repair on the Combat half of the Build card (critique pass 68).
    const row30 = container.querySelector('[data-decided="30"]')?.textContent ?? ''
    expect(row30).toContain('On the Base tile, Build is always a base upgrade')
    expect(row30).toContain('Repair is a card option (the Combat half of a Build card)')
    expect(row30).not.toContain('Repair is its own card')
    expect(row30).not.toContain('base hex')
    // Row 65 asks its question under Spec v1, in the past tense (critique pass 70).
    const row65 = container.querySelector('[data-decided="65"]')?.textContent ?? ''
    expect(row65).toContain('Under Spec v1, exchange count was coupled to deck size')
    expect(row65).toContain('One adjacent grunt dealt 8 per round')
    expect(row65).not.toContain('deals 8 per round')
    // Open readings are not listed as decided.
    expect(numbers).not.toContain(63)
    expect(container.querySelector('nav a[href="#recent"]')).not.toBeNull()
  })

  it('names the Haul card, not a rules table row or a ruling number (critique pass 21)', () => {
    const { container } = render(<DecisionsPage />)
    for (const n of [59, 60]) {
      const text = container.querySelector(`[data-decided="${n}"]`)?.textContent ?? ''
      expect(text, `row ${n}`).toContain('The Haul card')
      expect(text, `row ${n}`).not.toMatch(/\brow 20\b/i)
    }
    // Row 59 names its /config option by label and default, not "the flag" (critique pass 56).
    const row59 = container.querySelector('[data-decided="59"]')?.textContent ?? ''
    expect(row59).toContain(
      `Unticking "${metaFor('rulings.gatherNeedsNode')?.entry.label}" on the Config page (ticked by default)`,
    )
    expect(row59).not.toMatch(/\bthe flag\b/i)
    const row78 = container.querySelector('[data-question="78"] h3')?.textContent ?? ''
    expect(row78).toContain('In the written rules each Build card has a level, and')
    expect(row78).not.toMatch(/ruling \d/)
  })

  it('says what rule reading 70 leaves to the physical edition, not "a table question" (critique pass 32)', () => {
    const { container } = render(<DecisionsPage />)
    const text = container.querySelector('[data-question="70"]')?.textContent ?? ''
    expect(text).toContain('a question for the physical edition')
    expect(text).not.toMatch(/\btable question\b/i)
  })

  it('drops the serial comma in the readings and checks, as the rest of the site does (critique pass 24)', () => {
    /** A comma before the "and" or "or" that ends a list: "Shop III, Training II, or Training III". */
    const SERIAL = /,[^,;:.()]*, (?:and|or)\b/
    expect('Shop II, Shop III, Training II, or Training III').toMatch(SERIAL)
    expect('card orientation, enemy type, and health').toMatch(SERIAL)
    expect('Shop II, Shop III, Training II or Training III').not.toMatch(SERIAL)
    const { container } = render(<DecisionsPage />)
    const hits = (container.textContent ?? '').match(new RegExp(`[^.;:?]*${SERIAL.source}`, 'g'))
    expect(hits ?? []).toEqual([])
  })

  it('shows what Spec v2 changed under a decided reading, on its own line (critique pass 16)', () => {
    const { container } = render(<DecisionsPage />)
    const note = (n: number) =>
      container.querySelector(`[data-decided="${n}"] [data-testid="spec-v2"]`)?.textContent
    expect(note(7)).toMatch(/^Now in the written rules: .*a grunt deals 1 damage, an elite 3\./)
    // Row 7 reads for a visitor: no data words, no bare row number (critique pass 19).
    expect(note(7)).not.toMatch(/enemy record|row \d/)
    expect(note(55)).toContain('currency')
    expect(note(72)).toContain('Combat is engagements')
    expect(note(76)).toBeUndefined()
    expect(container.querySelector('[data-decided="75"]')?.textContent).not.toContain(
      'stays an option',
    )
    expect(container.textContent).not.toContain('The game plays each of them now.')
  })

  it('links each row it names: to the listed reading, or to the full table for a settled row', () => {
    const { container } = render(<DecisionsPage />)
    const row = (n: number) => container.querySelector(`[data-question="${n}"]`)
    // Row 46 points at row 9, which is open and listed on the page.
    const listed = [...row(46)!.querySelectorAll('a')].find((a) => a.textContent === 'row 9')
    expect(listed?.getAttribute('href')).toBe('#q-9')
    expect(container.querySelector('#q-9')).toBe(row(9))
    // Row 78 points at row 4, the third out-of-reach milestone (critique pass 70).
    const third = [...row(78)!.querySelectorAll('a')].find((a) => a.textContent === 'row 4')
    expect(third?.getAttribute('href')).toBe('#q-4')
    // Row 56 points at row 15, which is settled and not listed.
    expect(row(15)).toBeNull()
    // It leaves the site, so its label says so (critique pass 96).
    const hidden = [...row(56)!.querySelectorAll('a')].find(
      (a) => a.textContent === 'row 15 on GitHub',
    )
    expect(hidden?.getAttribute('href')).toBe(repoFileUrl('OPEN-QUESTIONS.md'))
    expect(row(56)?.textContent).toContain('when targets tie (row 15 on GitHub).')
    // Row 63 gives its reason in place: no citation of superseded row 62 (critique pass 70).
    expect(row(63)?.textContent).not.toMatch(/\brow 62\b/)
    expect(row(63)?.textContent).toContain('meets no enemies and never ends')
  })

  it('links a row decided recently in-page, and each number after "rows" (critique pass 33)', () => {
    const { container } = render(<DecisionsPage />)
    const decided = (n: number) => container.querySelector(`[data-decided="${n}"]`)
    const links = (n: number) => [...decided(n)!.querySelectorAll('a')]
    // Row 73 names row 7, which is listed under Decided recently: the link stays on the page.
    const row7 = links(73).find((a) => a.textContent === 'row 7')
    expect(row7?.getAttribute('href')).toBe('#q-7')
    expect(container.querySelector('#q-7')).toBe(decided(7))
    // Row 74 says "rows 65 and 69": each number links to its own reading.
    const listed = links(74).filter((a) => a.textContent === '65' || a.textContent === '69')
    expect(listed.map((a) => a.getAttribute('href'))).toEqual(
      expect.arrayContaining(['#q-65', '#q-69']),
    )
    expect(decided(74)?.textContent).toContain('rows 65 and 69')
    // Ids stay unique across open and decided readings.
    const ids = [...container.querySelectorAll('[id^="q-"]')].map((el) => el.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('words row 57 for a visitor: no raw rule tag or data file name (critique pass 20)', () => {
    const { container } = render(<DecisionsPage />)
    const row = container.querySelector('[data-question="57"]')?.textContent ?? ''
    expect(row).toContain('(not in the written rules)')
    expect(row).toContain('Setting: Set in the map tiles, not on the Config page')
    expect(row).toContain('3 Countryside and 5 Core tiles')
    expect(container.querySelector('[data-testid="readings"]')?.textContent).not.toMatch(
      /rule Core loop v2|tiles\.json/,
    )
  })

  it('words the open readings for a visitor: no formulas, phase numbers, report paths or config keys (critique pass 26)', () => {
    const { container } = render(<DecisionsPage />)
    const readings = container.querySelector('[data-testid="readings"]')?.textContent ?? ''
    expect(readings).not.toMatch(
      /floor\(|measured in phase|phase \d+ bot|Report: |rulings\.|offNodeAmount/,
    )
    // Reading 79 names no AUDIT date, docs/ path or ruling number (critique pass 56).
    expect(readings).not.toMatch(/\(AUDIT |docs\/|\bruling \d/)
    // The open readings name no wave track or clock, words no page defines (critique pass 56).
    expect(readings).not.toMatch(/wave track|\bclock\b/i)
    expect(container.querySelector('[data-question="63"]')?.textContent).toContain(
      'What makes a run end if nobody steps off the Base tile?',
    )
    expect(container.querySelector('[data-question="79"]')?.textContent).toContain(
      'Harvest (spent nodes work again).',
    )
    // Readings 64 and 68 name both node kinds, as the /config helps do (critique pass 82).
    expect(container.querySelector('[data-question="64"]')?.textContent).toContain(
      'Each spawn node spawns 1 more grunt, and each elite spawn node 1 more elite, per Combat every 4 rounds',
    )
    expect(container.querySelector('[data-question="68"]')?.textContent).toContain(
      'Each spawn node and elite spawn node spawns 1 enemy per 2 players, rounded up.',
    )
    expect(readings).not.toContain('Each node spawns')
    expect(container.querySelector('[data-question="78"]')?.textContent).toContain(
      'Build levels: Any tier plays the Spec v1 rule',
    )
  })

  it('links every repository file it names to GitHub, and each file exists', () => {
    const { container } = render(<DecisionsPage />)
    const prefix = repoFileUrl('')
    const links = [...container.querySelectorAll<HTMLAnchorElement>(`a[href^="${prefix}"]`)]
    const paths = links.map((a) => a.getAttribute('href')!.slice(prefix.length))
    expect(paths).toContain('OPEN-QUESTIONS.md')
    expect(paths).toContain('docs/DECISIONS.md')
    for (const path of paths) expect(repoFiles.has(path), path).toBe(true)
    // No full file path is left as bare code text.
    const bare = [...container.querySelectorAll('code')].filter(
      (c) => /\/.*\.(md|csv|html)$/.test(c.textContent ?? '') && c.parentElement?.tagName !== 'A',
    )
    expect(bare).toEqual([])
  })

  it('counts the open readings and the checks in its first line', () => {
    const { container } = render(<DecisionsPage />)
    const open = openQuestions(parseQuestions(questionsMd)).length
    const calls = parseUserCalls(auditMd).length
    expect(container.querySelector('p')?.textContent).toMatch(
      new RegExp(`^${open} rule readings and ${calls} checks wait on the designer\\. `),
    )
  })

  it('links its named page nav to the three section headings', () => {
    const { container } = render(<DecisionsPage />)
    const nav = within(container).getByRole('navigation', { name: 'On this page' })
    const links = [...nav.querySelectorAll('a')]
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['#readings', '#recent', '#checks'])
    expect(links.map((a) => a.textContent)).toEqual(['Rule readings', 'Decided recently', 'Checks'])
    for (const a of links) {
      const heading = container.querySelector(a.getAttribute('href')!)
      expect(heading?.tagName, a.textContent!).toBe('H2')
      expect(heading?.textContent).toBe(a.textContent)
    }
  })

  it('draws the page, lists, items, headings and quiet lines with their classes', () => {
    const { container } = render(<DecisionsPage />)
    expect(container.firstElementChild?.getAttribute('class')).toBe(styles.page)
    const lists = ['readings', 'recent', 'checks'].flatMap((id) => [
      ...container.querySelectorAll(`[data-testid="${id}"]`),
    ])
    expect(lists.length).toBe(4)
    for (const list of lists) {
      expect(list.getAttribute('class')).toBe(styles.list)
      for (const li of list.querySelectorAll(':scope > li')) {
        expect(li.getAttribute('class')).toBe(styles.item)
      }
    }
    const open = container.querySelector('[data-question="63"]')!
    const h3 = open.querySelector('h3')!
    expect(h3.getAttribute('class')).toBe(styles.question)
    expect(h3.lastElementChild?.getAttribute('class')).toBe(styles.muted)
    expect(h3.lastElementChild?.textContent).toMatch(/^\(.*\)$/)
    const status = [...open.querySelectorAll('p')].find((p) => p.textContent?.startsWith('Status:'))
    expect(status?.getAttribute('class')).toBe(styles.muted)
    const decided = container.querySelector('[data-decided="76"]')!
    const h4 = decided.querySelector('h4')!
    expect(h4.getAttribute('class')).toBe(styles.question)
    expect(h4.lastElementChild?.getAttribute('class')).toBe(styles.muted)
    expect(h4.lastElementChild?.textContent).toBe('(rule 6.9)')
    expect(decided.querySelector('[data-testid="asked"]')?.getAttribute('class')).toBe(styles.muted)
  })

  it('says when a reading is engine code or no setting, and joins two settings with a semicolon', () => {
    const { container } = render(<DecisionsPage />)
    const setting = (n: number) =>
      [...container.querySelectorAll(`[data-question="${n}"] p`)].find((p) =>
        p.textContent?.startsWith('Setting:'),
      )
    expect(setting(61)?.textContent).toBe('Setting: engine code, not a setting')
    expect(setting(58)?.textContent).toBe('Setting: not a config setting')
    // Row 9 names two settings, and the game uses the values it names.
    const row9 = setting(9)!
    expect(row9.querySelectorAll('a').length).toBe(2)
    expect(row9.textContent).toMatch(/^Setting: [^;]+: [^;]+; [^;]+: [^;]+$/)
    expect(row9.textContent).not.toContain('The game uses')
    expect(row9.querySelector('strong')).toBeNull()
    // Row 4 proposes a value the game does not use: the note is drawn in the differs class.
    const differs = setting(4)!.querySelector('strong')
    expect(differs?.textContent).toBe(' (The game uses 10. This reading proposes 8.)')
    expect(differs?.getAttribute('class')).toBe(styles.differs)
  })

  it('names each decision date group by its heading and explains the recent list', () => {
    const { container } = render(<DecisionsPage />)
    for (const date of ['2026-10-11', '2026-10-09']) {
      const region = within(container).getByRole('region', { name: `Decided on ${date}` })
      expect(region.querySelector('h3')?.id).toBe(`decided-${date}`)
      expect(within(region).getByTestId('recent').getAttribute('data-date')).toBe(date)
    }
    const intro = container.querySelector('#recent')?.nextElementSibling
    expect(intro?.textContent).toBe(
      `Readings the designer decided on the last 2 decision dates, newest first. ${RECENT_NOTE}`,
    )
  })

  it('draws no empty paragraph for a reading with only a written-rules line, and bolds that line label', () => {
    const { container } = render(<DecisionsPage />)
    const empty = [...container.querySelectorAll('p')].filter((p) => p.textContent?.trim() === '')
    expect(empty).toEqual([])
    // Row 7 has only the written-rules note: the asked line and the note, nothing else.
    const row7 = container.querySelector('[data-decided="7"]')!
    expect([...row7.querySelectorAll('p')].map((p) => p.dataset.testid)).toEqual([
      'asked',
      'spec-v2',
    ])
    const label = row7.querySelector('[data-testid="spec-v2"] > strong')
    expect(label?.textContent).toBe(`${SPEC_V2_LINE}:`)
  })

  it('leads each check with its bold title, followed by its text', () => {
    const { container } = render(<DecisionsPage />)
    const checks = [...container.querySelectorAll('[data-testid="checks"] > li')]
    expect(checks.length).toBe(parseUserCalls(auditMd).length)
    for (const li of checks) {
      const title = li.firstElementChild
      expect(title?.tagName).toBe('STRONG')
      expect(li.textContent?.length, title?.textContent ?? '').toBeGreaterThan(
        (title?.textContent?.length ?? 0) + 10,
      )
    }
    const first = checks[0]!
    expect(first.querySelector('strong')?.textContent).toBe(
      'Write the Event Calendar experiment (2026-10-11).',
    )
    expect(first.textContent).toMatch(
      /^Write the Event Calendar experiment \(2026-10-11\)\. The designer's planned experiment/,
    )
  })
})
