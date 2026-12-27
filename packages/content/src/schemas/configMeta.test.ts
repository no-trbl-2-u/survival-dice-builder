import { describe, expect, it } from 'vitest'
import metaJson from '../../data/config.meta.json' with { type: 'json' }
import { ConfigMetaEntrySchema, ConfigMetaSchema } from './configMeta.ts'

type Rec = Record<string, unknown>

const meta = metaJson as Record<string, Rec>
const entry = (path: string): Rec => structuredClone(meta[path]!)
const players = (): Rec => entry('players.min')
const reveal = (): Rec => entry('clock.forcedRevealEvery')
const defeated = (): Rec => entry('combat.engage.defeatedDice')
const starters = (): Rec => entry('player.starterSkills')

const passes = (v: unknown) => ConfigMetaEntrySchema.safeParse(v).success

describe('config metadata schema edges (18.1)', () => {
  it('the shipped metadata passes', () => {
    expect(ConfigMetaSchema.safeParse(metaJson).success).toBe(true)
    for (const e of [players(), reveal(), defeated(), starters()]) expect(passes(e)).toBe(true)
  })

  it('an entry carries no other keys', () => {
    expect(passes({ ...players(), note: 'x' })).toBe(false)
  })

  it('the label, help, rule, empty placeholder and each option phrase must not be blank', () => {
    expect(passes({ ...players(), label: '' })).toBe(false)
    expect(passes({ ...players(), help: '' })).toBe(false)
    expect(passes({ ...players(), rule: '' })).toBe(false)
    expect(passes({ ...reveal(), empty: '' })).toBe(false)
    expect(passes({ ...defeated(), options: { hit: 'Still hit (default)', cancelled: '' } })).toBe(
      false,
    )
  })

  it('unused is true or "retired", never false or another word', () => {
    expect(passes({ ...players(), unused: true })).toBe(true)
    expect(passes({ ...players(), unused: 'retired' })).toBe(true)
    expect(passes({ ...players(), unused: false })).toBe(false)
    expect(passes({ ...players(), unused: 'later' })).toBe(false)
  })

  it('a slider range is two whole numbers, a low of 0 or more and a high of 1 or more', () => {
    expect(passes({ ...players(), range: [0, 1] })).toBe(true)
    for (const range of [[-1, 6], [1, 0], [1.5, 6], [1, 6.5], [1], [1, 6, 9]]) {
      expect(passes({ ...players(), range })).toBe(false)
    }
  })

  it('a source names skills, cards or presets only', () => {
    for (const source of ['skills', 'cards', 'presets']) {
      expect(passes({ ...starters(), source })).toBe(true)
    }
    expect(passes({ ...starters(), source: 'enemies' })).toBe(false)
  })

  it('a Combat model is engage or exchange only', () => {
    expect(passes({ ...defeated(), combatModel: 'exchange' })).toBe(true)
    expect(passes({ ...defeated(), combatModel: 'skirmish' })).toBe(false)
  })
})
