import { describe, expect, it } from 'vitest'
import { defaultContent } from './content.ts'
import { fillKit, kitBlock, surveyQuestions } from './playtestKit.ts'
import { gatherText } from './ruleText.ts'

const content = defaultContent
const config = content.config

describe('kitBlock', () => {
  it('teaches the v2 loop from config: no wave track, no 6-card deck', () => {
    const teach = kitBlock('teach', content)
    expect(teach).toContain('10-card deck')
    expect(teach).toContain('knocked out')
    expect(teach).toContain('Step off the edge')
    expect(teach).not.toMatch(/wave track|6-card/)
  })

  it('says how the Training Ground opens and when its draft runs', () => {
    const teach = kitBlock('teach', content)
    expect(teach).toMatch(/buy Training I \(play a Build card and pay \d+ materials\)/)
    expect(teach).toContain('at the end of rounds 2, 4, 6 and so on')
    expect(teach).not.toContain('once the Training Ground is open')
  })

  it('follows a changed config', () => {
    const knockout = { ...config.knockout, returnHealthDivisor: 3 }
    expect(kitBlock('teach', { ...content, config: { ...config, knockout } })).toContain(
      'one third of their maximum health',
    )
    const exchange = { ...config, combat: { ...config.combat, model: 'exchange' as const } }
    expect(surveyQuestions(exchange).some((q) => q.label === 'Exchanges fair')).toBe(true)
    expect(surveyQuestions(config).some((q) => q.label === 'Engagements fair')).toBe(true)
  })

  it('numbers the survey, the answer block, and the report summary from one list', () => {
    const rated = surveyQuestions(config).filter((q) => q.rated)
    expect(kitBlock('questions', content).split('\n')).toHaveLength(
      2 + surveyQuestions(config).length,
    )
    expect(kitBlock('survey-summary', content).split('\n')).toHaveLength(2 + rated.length)
    expect(kitBlock('answers', content)).toContain('5 engagements fair:')
  })
})

describe('kitBlock with a second deck preset', () => {
  // A 12-card, hand-6 preset with no Gather card, listed before the default one.
  const big = {
    id: 'deck-12-hand-6',
    handSize: 6,
    cards: [
      { card: 'starter-move', quantity: 6 },
      { card: 'starter-rest', quantity: 6 },
    ],
  }
  const withPreset = (preset: string) => ({
    ...content,
    config: { ...config, deck: { ...config.deck, preset, presets: [big, ...config.deck.presets] } },
  })

  it('reads the chosen preset, not the first one listed', () => {
    const kit = withPreset(config.deck.preset)
    const teach = kitBlock('teach', kit)
    expect(teach).toContain('Your 10-card deck')
    expect(teach).toContain('Draw 5 at a time.')
    expect(teach).toContain(`- ${gatherText(2, kit.config)}. Each node gives materials once.`)
  })

  it("counts the chosen preset's cards and hand, and gathers 0 when it has no Gather card", () => {
    const kit = withPreset(big.id)
    const teach = kitBlock('teach', kit)
    expect(teach).toContain('Your 12-card deck')
    expect(teach).toContain('Draw 6 at a time.')
    expect(teach).toContain(`- ${gatherText(0, kit.config)}. Each node gives materials once.`)
    expect(surveyQuestions(kit.config)[1]?.text).toBe(
      'The 12-card deck with a hand of 6 gave a good number of turns in each phase.',
    )
  })

  it('throws on an unknown block name', () => {
    expect(() => kitBlock('nope', content)).toThrow('unknown kit block: nope')
  })
})

describe('fillKit', () => {
  it('replaces the block between its markers and keeps the prose', () => {
    const text =
      '# Survey\n\nIntro.\n\n<!-- kit:questions -->\nold\n<!-- /kit:questions -->\n\n<!-- kit:answers -->\n<!-- /kit:answers -->\n'
    const out = fillKit('SURVEY.md', text, content)
    expect(out).toContain('Intro.')
    expect(out).not.toContain('old')
    expect(out).toContain('| 1 | The trip out to gather')
  })

  it('throws when a marker pair is missing', () => {
    expect(() => fillKit('PROTOCOL.md', '# Protocol\n', content)).toThrow(/kit:teach/)
  })

  it('throws when only the closing marker is there, or it comes first', () => {
    expect(() => fillKit('PROTOCOL.md', 'a\n<!-- /kit:teach -->\n', content)).toThrow(
      'PROTOCOL.md: missing the <!-- kit:teach --> block',
    )
    expect(() =>
      fillKit('PROTOCOL.md', '<!-- /kit:teach -->\nold\n<!-- kit:teach -->\n', content),
    ).toThrow(/kit:teach/)
  })

  it('fills every block of a file and turns Windows line endings into \\n', () => {
    const text =
      '# Survey\r\n\r\n<!-- kit:questions -->\r\n<!-- /kit:questions -->\r\n<!-- kit:answers -->\r\nold\r\n<!-- /kit:answers -->\r\n'
    const out = fillKit('SURVEY.md', text, content)
    expect(out).not.toContain('\r')
    expect(out).toBe(
      `# Survey\n\n<!-- kit:questions -->\n${kitBlock('questions', content)}\n<!-- /kit:questions -->\n<!-- kit:answers -->\n${kitBlock('answers', content)}\n<!-- /kit:answers -->\n`,
    )
  })
})
