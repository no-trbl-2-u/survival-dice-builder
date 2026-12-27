import { describe, expect, it } from 'vitest'
import proposalsJson from '../../data/proposals.json' with { type: 'json' }
import { MeasuredSchema, ProposalSchema, ProposalsFileSchema } from './proposals.ts'

type Rec = Record<string, unknown>

const forced = (): Rec => structuredClone(proposalsJson.find((p) => p.id === 'forced-reveal')!)
const measured = (): Rec => structuredClone(forced().measured as Rec)
const batch = (): Rec => structuredClone(proposalsJson[0]!.measured.bots.default.standard)
const pair = (): Rec => ({ standard: batch(), proposal: batch() })
const withBatch = (b: unknown): Rec => {
  const m = measured()
  ;(m.bots as Rec).default = { standard: b, proposal: batch() }
  return m
}
const without = (r: Rec, key: string): Rec =>
  Object.fromEntries(Object.entries(r).filter(([k]) => k !== key))

const passes = (schema: { safeParse: (v: unknown) => { success: boolean } }, v: unknown) =>
  schema.safeParse(v).success

describe('proposal schema edges (18.1)', () => {
  it('the shipped proposals pass', () => {
    expect(passes(ProposalsFileSchema, proposalsJson)).toBe(true)
  })

  it('every shipped proposal is checked, not passed through', () => {
    expect(passes(ProposalsFileSchema, [{ ...forced(), id: 'Forced Reveal' }])).toBe(false)
  })

  it('a proposal id must be lower-case kebab-case, matched whole', () => {
    expect(passes(ProposalSchema, { ...forced(), id: 'forced-reveal-2' })).toBe(true)
    expect(passes(ProposalSchema, { ...forced(), id: 'Forced-reveal' })).toBe(false)
    expect(passes(ProposalSchema, { ...forced(), id: 'forced reveal' })).toBe(false)
    expect(passes(ProposalSchema, { ...forced(), id: '' })).toBe(false)
  })

  it('a proposal row takes 1 but not 0 or a fraction', () => {
    expect(passes(ProposalSchema, { ...forced(), row: 1 })).toBe(true)
    expect(passes(ProposalSchema, { ...forced(), row: 0 })).toBe(false)
    expect(passes(ProposalSchema, { ...forced(), row: 63.5 })).toBe(false)
  })

  it.each(['label', 'about'])('a proposal %s must not be blank', (field) => {
    expect(passes(ProposalSchema, { ...forced(), [field]: '' })).toBe(false)
  })

  it('a proposal sets at least one option, each with a path and no other keys', () => {
    expect(passes(ProposalSchema, { ...forced(), options: [] })).toBe(false)
    expect(passes(ProposalSchema, { ...forced(), options: [{ path: '', value: 3 }] })).toBe(false)
    expect(
      passes(ProposalSchema, { ...forced(), options: [{ path: 'clock.x', value: 3, note: 'n' }] }),
    ).toBe(false)
  })

  it('a proposal advice is turn-on, playtest or keep-off, and is required', () => {
    for (const advice of ['turn-on', 'playtest', 'keep-off']) {
      expect(passes(ProposalSchema, { ...forced(), advice })).toBe(true)
    }
    expect(passes(ProposalSchema, { ...forced(), advice: 'maybe' })).toBe(false)
    expect(passes(ProposalSchema, without(forced(), 'advice'))).toBe(false)
  })

  it('a proposal Combat model is engage or exchange', () => {
    expect(passes(ProposalSchema, { ...forced(), combatModel: 'engage' })).toBe(true)
    expect(passes(ProposalSchema, { ...forced(), combatModel: 'exchange' })).toBe(true)
    expect(passes(ProposalSchema, { ...forced(), combatModel: 'duel' })).toBe(false)
  })

  it('a proposal takes no other keys, and its measured effect is checked', () => {
    expect(passes(ProposalSchema, without(forced(), 'measured'))).toBe(true)
    expect(passes(ProposalSchema, { ...forced(), note: 'n' })).toBe(false)
    expect(passes(ProposalSchema, { ...forced(), measured: { ...measured(), seats: 0 } })).toBe(
      false,
    )
  })

  it.each(['seats', 'runs'])('a measured %s takes 1 but not 0 or a fraction', (field) => {
    expect(passes(MeasuredSchema, { ...measured(), [field]: 1 })).toBe(true)
    expect(passes(MeasuredSchema, { ...measured(), [field]: 0 })).toBe(false)
    expect(passes(MeasuredSchema, { ...measured(), [field]: 1.5 })).toBe(false)
  })

  it('a measured effect needs both bots, each with both batches, and no other keys', () => {
    expect(passes(MeasuredSchema, { ...measured(), note: 'n' })).toBe(false)
    expect(passes(MeasuredSchema, { ...measured(), bots: { default: pair() } })).toBe(false)
    expect(
      passes(MeasuredSchema, {
        ...measured(),
        bots: { default: pair(), defender: pair(), greedy: pair() },
      }),
    ).toBe(false)
    expect(
      passes(MeasuredSchema, {
        ...measured(),
        bots: { default: { standard: batch() }, defender: pair() },
      }),
    ).toBe(false)
    expect(
      passes(MeasuredSchema, {
        ...measured(),
        bots: { default: { ...pair(), extra: batch() }, defender: pair() },
      }),
    ).toBe(false)
  })

  it.each(['median', 'stalled'])('a batch %s takes 0 but not -1 or a fraction', (field) => {
    expect(passes(MeasuredSchema, withBatch({ ...batch(), [field]: 0 }))).toBe(true)
    expect(passes(MeasuredSchema, withBatch({ ...batch(), [field]: -1 }))).toBe(false)
    expect(passes(MeasuredSchema, withBatch({ ...batch(), [field]: 0.5 }))).toBe(false)
  })

  it('a batch middle half is two whole numbers of 0 or more', () => {
    expect(passes(MeasuredSchema, withBatch({ ...batch(), middle: [0, 0] }))).toBe(true)
    expect(passes(MeasuredSchema, withBatch({ ...batch(), middle: [6] }))).toBe(false)
    expect(passes(MeasuredSchema, withBatch({ ...batch(), middle: [6, 7, 8] }))).toBe(false)
    expect(passes(MeasuredSchema, withBatch({ ...batch(), middle: [-1, 7] }))).toBe(false)
    expect(passes(MeasuredSchema, withBatch({ ...batch(), middle: [6, 7.5] }))).toBe(false)
  })

  it('a batch takes no other keys', () => {
    expect(passes(MeasuredSchema, withBatch({ ...batch(), mean: 6 }))).toBe(false)
  })
})
