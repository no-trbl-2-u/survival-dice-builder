import fs from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import raw from '../data/proposals.json' with { type: 'json' }
import { metaFor } from './configMeta.ts'
import { defaultContent } from './content.ts'
import { openQuestions, parseQuestions } from './decisions.ts'
import {
  adviceText,
  applyProposal,
  BOTS_TEXT,
  defaultProposals,
  measuredText,
  proposalForRow,
  proposalProblems,
  proposalSetsText,
  proposalsIn,
  withProposal,
} from './proposals.ts'
import { GameConfigSchema } from './schemas/config.ts'
import { ProposalsFileSchema, type Proposal } from './schemas/proposals.ts'

const root = new URL('../../../', import.meta.url)
const questionsMd = fs.readFileSync(new URL('OPEN-QUESTIONS.md', root), 'utf-8')
const config = defaultContent.config
const byId = (id: string) => {
  const p = defaultProposals.find((x) => x.id === id)
  if (!p) throw new Error(id)
  return p
}

/** Build-process words a player cannot place (the /decisions and /config scans). */
const BUILD_WORD = /\b(?:rows? \d+|phases? \d+|Combat v\d|core loop v\d|Spec v\d)\b/i

describe('proposals (rule 18.1)', () => {
  it('rule 18.1: the shipped file parses and has no problems', () => {
    expect(ProposalsFileSchema.safeParse(raw).success).toBe(true)
    expect(proposalProblems(defaultProposals)).toEqual([])
  })

  it('rule 18.1: every structural row still open has a proposal', () => {
    const structural = openQuestions(parseQuestions(questionsMd)).filter((q) =>
      q.status.includes('structural'),
    )
    expect(structural.length).toBeGreaterThan(0)
    for (const q of structural) expect(proposalForRow(q.number), `row ${q.number}`).toBeDefined()
  })

  it('rule 18.1: catches each problem kind on a broken copy', () => {
    const base = byId('forced-reveal')
    const broken: Proposal[] = [
      { ...base, id: 'unknown', row: 1, options: [{ path: 'clock.nope', value: 3 }] },
      { ...base, id: 'group', row: 2, options: [{ path: 'clock', value: 3 }] },
      { ...base, id: 'same', row: 3, options: [{ path: 'clock.forcedRevealEvery', value: null }] },
      { ...base, id: 'bad', row: 4, options: [{ path: 'clock.forcedRevealEvery', value: -1 }] },
      { ...base, id: 'bad', row: 4 },
      { ...base, id: 'exch', row: 5, combatModel: 'exchange' },
      { ...base, id: 'none', row: 6, measured: undefined },
    ]
    const problems = proposalProblems(broken)
    for (const text of [
      'unknown: clock.nope is not a config key',
      'group: clock is not a config key',
      'same: clock.forcedRevealEvery equals the default',
      'bad: the config schema rejects the result',
      'bad: repeated id',
      'bad: repeated row 4',
      'exch: measured under a Combat model it does not act under',
      'none: no measured effect under the default Combat model',
    ])
      expect(problems).toContain(text)
  })

  it('rule 18.1: each problem is reported alone, and only for a real config field', () => {
    const base = byId('forced-reveal')
    const only = (options: Proposal['options'], extra: Partial<Proposal> = {}) =>
      proposalProblems([{ ...base, id: 'x', options, ...extra }])
    // An unknown path is only "not a config key": the schema check waits for known paths.
    expect(only([{ path: 'clock.nope', value: 3 }])).toEqual(['x: clock.nope is not a config key'])
    expect(only([{ path: 'clock', value: 3 }])).toEqual(['x: clock is not a config key'])
    // Inherited names and array members are not fields.
    for (const path of [
      'clock.toString',
      'clock.constructor',
      '__proto__.toString',
      'deck.presets.length',
    ])
      expect(only([{ path, value: 3 }]), path).toEqual([`x: ${path} is not a config key`])
    // A top-level field and an array-valued field are fields.
    expect(only([{ path: 'miniatureLimit', value: config.miniatureLimit + 1 }])).toEqual([])
    // An array value equal to the default is caught by value, not by reference.
    expect(only([{ path: 'deck.presets', value: structuredClone(config.deck.presets) }])).toEqual([
      'x: deck.presets equals the default',
    ])
    // A proposal that acts only under the other Combat model needs no measured effect.
    expect(only(base.options, { combatModel: 'exchange', measured: undefined })).toEqual([])
    expect(only(base.options, { combatModel: config.combat.model, measured: undefined })).toEqual([
      'x: no measured effect under the default Combat model',
    ])
  })

  it('rule 18.1: a broken proposals file stops the content from loading', async () => {
    const load = async (file: unknown) => {
      vi.resetModules()
      vi.doMock('../data/proposals.json', () => ({ default: file }))
      try {
        return await import('./proposals.ts')
      } finally {
        vi.doUnmock('../data/proposals.json')
      }
    }
    await expect(load([{ id: 'x' }])).rejects.toThrow(/^Invalid proposals\.json: /)
    await expect(load([raw[0], raw[0]])).rejects.toThrow(
      'Invalid proposals.json:\n  - forced-reveal: repeated id\n  - forced-reveal: repeated row 63',
    )
    expect((await load(raw)).defaultProposals).toHaveLength(raw.length)
  })

  it('rule 18.1: each proposal is named by the start of the field it sets', () => {
    for (const p of defaultProposals) {
      const path = p.options[0]?.path ?? ''
      const field = metaFor(path)?.entry.label ?? ''
      expect(field.startsWith(p.label), `${p.id}: "${p.label}" vs "${field}"`).toBe(true)
    }
    expect(byId('seat-scaling').label).toBe('Spawns scale with players')
    expect(byId('new-tile-delay').label).toBe('New tile waits')
  })

  it('rule 18.1: no proposal sets a default value (drift guard)', () => {
    for (const p of defaultProposals) expect(proposalsIn(config, [p]), p.id).toEqual([])
  })

  it('rule 18.1: applyProposal sets the options, passes the schema, and keeps the input', () => {
    const before = JSON.stringify(config)
    const next = applyProposal(config, byId('forced-reveal'))
    expect(JSON.stringify(config)).toBe(before)
    expect(next.clock.forcedRevealEvery).toBe(3)
    expect(GameConfigSchema.safeParse(next).success).toBe(true)
    for (const p of defaultProposals) expect(() => applyProposal(config, p)).not.toThrow()
  })

  it('rule 18.1: proposalsIn finds applied proposals and not half-applied ones', () => {
    const two = applyProposal(applyProposal(config, byId('forced-reveal')), byId('spawn-range'))
    expect(proposalsIn(two).map((p) => p.id)).toEqual(['forced-reveal', 'spawn-range'])
    const both: Proposal = {
      ...byId('forced-reveal'),
      options: [...byId('forced-reveal').options, ...byId('spawn-range').options],
    }
    const half = withProposal(config, byId('forced-reveal'))
    expect(proposalsIn(half, [both])).toEqual([])
    expect(proposalsIn(withProposal(half, both), [both])).toEqual([both])
  })

  it('rule 18.1: proposalSetsText names each value Apply sets and the rule it plays', () => {
    expect(proposalSetsText(byId('spawn-range'))).toBe(
      'Apply sets Spawn range to 4. With it: A spawn node gets 1 grunt at each Combat, if a player figure, a Barricade, a Tower or any hex of the Base tile is within 4 hexes. An elite spawn node gets 1 elite at each Combat, if a player figure, a Barricade, a Tower or any hex of the Base tile is within 4 hexes.',
    )
    expect(proposalSetsText(byId('seat-scaling'))).toMatch(
      /^Apply sets Spawns scale with players to on\. With it: .*for each 2 players, rounded up/,
    )
    expect(proposalSetsText(byId('forced-reveal'))).toContain('in the last 3 rounds')
    for (const p of defaultProposals)
      for (const o of p.options) {
        const value = typeof o.value === 'boolean' ? (o.value ? 'on' : 'off') : String(o.value)
        expect(proposalSetsText(p), p.id).toMatch(new RegExp(` to (every )?${value}\\b`))
      }
  })

  it('rule 18.1: an "every" field reads as a sentence on the Apply line (critique pass 90)', () => {
    expect(proposalSetsText(byId('forced-reveal'))).toMatch(
      /^Apply sets Forced reveal to every 3 rounds\. With it: /,
    )
    expect(proposalSetsText(byId('spawn-ramp'))).toMatch(
      /^Apply sets Spawn ramp to every 4 rounds\. With it: /,
    )
    for (const p of defaultProposals) expect(proposalSetsText(p), p.id).not.toMatch(/ every to /)
  })

  it('rule 18.1: proposalSetsText joins options, says each rule line once, and falls back to the path', () => {
    const range = byId('spawn-range')
    const twice: Proposal = { ...range, options: [...range.options, ...range.options] }
    const text = proposalSetsText(twice)
    expect(text).toMatch(/^Apply sets Spawn range to 4 and Spawn range to 4\. With it: /)
    expect(text.split('within 4 hexes. An elite').length, text).toBe(2)
    expect(proposalSetsText({ ...range, options: [{ path: 'clock.nope', value: 3 }] })).toBe(
      'Apply sets clock.nope to 3.',
    )
  })

  it('rule 18.1: each advice reads in plain words', () => {
    expect(adviceText(byId('spawn-ramp'))).toBe(
      'Recommendation from the bot batches: it needs a playtest.',
    )
    expect(adviceText(byId('seat-scaling'))).toBe(
      'Recommendation from the bot batches: keep it off.',
    )
  })

  it('rule 18.1: a batch with exactly half its runs stopped still reads as a median end round', () => {
    const p = byId('forced-reveal')
    const m = p.measured
    if (!m) throw new Error('forced-reveal is measured')
    const half = { ...m.bots.defender.standard, stalled: m.runs / 2 }
    const text = measuredText(p, {
      ...m,
      bots: { ...m.bots, defender: { standard: half, proposal: half } },
    })
    expect(text).toContain('Defender bot, median end round:')
    expect(text).not.toContain('More than half')
  })

  it('rule 18.1: the measured and advice lines are plain words', () => {
    const reveal = measuredText(byId('forced-reveal'))
    expect(reveal).toContain('Measured with Engagements Combat, 200 bot runs each, solo.')
    expect(reveal).toContain('Defender bot, median end round: 10 with or without the proposal.')
    expect(reveal).toContain(
      'Runs stopped with the base still standing: standard rules 26, with the proposal 1.',
    )
    expect(reveal).not.toContain('round reached')
    const gather = measuredText(byId('gather-off-node'))
    expect(gather).toContain(
      'Default bot, median end round: standard rules 6, with the proposal 8.',
    )
    expect(gather).toContain(
      'Defender bot, median round reached: standard rules 10, with the proposal 23. Runs stopped with the base still standing: standard rules 26, with the proposal 157. More than half the runs were stopped, so that median is the round a run was stopped, not the round the base fell.',
    )
    for (const p of defaultProposals) {
      const m = p.measured
      if (!m) continue
      const most = [m.bots.defender.standard, m.bots.defender.proposal].some(
        (b) => b.stalled * 2 > m.runs,
      )
      expect(measuredText(p).includes('Defender bot, median end round:'), p.id).toBe(!most)
    }
    for (const p of defaultProposals)
      expect(measuredText(p), p.id).not.toMatch(/middle half|sim cap|the sim|;|, now /)
    expect(measuredText(byId('seat-scaling'))).toContain('4 players')
    expect(BOTS_TEXT).toContain('The default bot gathers')
    expect(BOTS_TEXT).toContain('The defender bot stays near the base')
    expect(BOTS_TEXT).not.toMatch(/, and /)
    expect(adviceText(byId('forced-reveal'))).toBe(
      'Recommendation from the bot batches: turn it on.',
    )
    const unmeasured: Proposal = { ...byId('forced-reveal'), measured: undefined }
    expect(measuredText(unmeasured)).toBe(
      'Not measured with Engagements Combat: this option changes nothing until Combat uses Exchanges.',
    )
    expect(adviceText(unmeasured)).toContain('an earlier bot batch with Exchanges Combat')
    for (const p of defaultProposals)
      for (const text of [
        p.label,
        p.about,
        measuredText(p),
        adviceText(p),
        measuredText({ ...p, measured: undefined }),
        adviceText({ ...p, measured: undefined }),
      ])
        expect(text, p.id).not.toMatch(/\b(?:engagements|exchanges)\b/)
    for (const p of defaultProposals)
      for (const text of [p.label, p.about, measuredText(p), adviceText(p)])
        expect(text, p.id).not.toMatch(BUILD_WORD)
  })

  it('rule 18.1: an about line keeps "stall" and "stop" for the sim-stopped runs it measures', () => {
    for (const p of defaultProposals) expect(p.about, p.id).not.toMatch(/\b(?:stall|stop)/i)
  })
})
