import { describe, expect, it } from 'vitest'
import { defaultRawContent } from '../content.ts'
import { GameConfigSchema } from './config.ts'

/* eslint-disable @typescript-eslint/no-explicit-any -- hand-edited copies of the raw config */
const config = (): any => structuredClone(defaultRawContent['config.default.json'])
const passes = (c: unknown) => GameConfigSchema.safeParse(c).success

describe('game config defaults (stored configs without newer keys)', () => {
  it('the shipped config passes', () => {
    expect(passes(config())).toBe(true)
  })

  it('a config with no enemy die gets the shipped Table 4 die and its damage', () => {
    const c = config()
    const shipped = structuredClone(c.combat.engage)
    delete c.combat.engage
    expect(GameConfigSchema.parse(c).combat.engage).toEqual(shipped)
  })

  it('a config with no loseCurrency loses currency on a knockout (14.2, ruling 30)', () => {
    const c = config()
    delete c.knockout.loseCurrency
    expect(GameConfigSchema.parse(c).knockout.loseCurrency).toBe(true)
  })

  it('a config with no unpicked sends unpicked Skills to the pool', () => {
    const c = config()
    delete c.draft.unpicked
    expect(GameConfigSchema.parse(c).draft.unpicked).toBe('pool')
  })

  it('a config with no buildLevels plays levelled Build cards (11.4, 12.1, ruling 25)', () => {
    const c = config()
    delete c.rulings.buildLevels
    expect(GameConfigSchema.parse(c).rulings.buildLevels).toBe('levelled')
  })

  it('a config stored before the Event Calendar passes with no calendar', () => {
    const c = config()
    delete c.calendar
    const r = GameConfigSchema.safeParse(c)
    expect(r.success && r.data.calendar).toBeUndefined()
    expect(r.success).toBe(true)
  })
})

describe('game config lists', () => {
  it.each<[string, (c: any) => void]>([
    ['no starter Skills', (c) => (c.player.starterSkills = [])],
    ['a deck preset with no cards', (c) => (c.deck.presets[0].cards = [])],
    ['no deck presets', (c) => (c.deck.presets = [])],
    ['a Sundial with no days', (c) => (c.calendar.sundial.days = [])],
  ])('%s is rejected', (_name, edit) => {
    const c = config()
    edit(c)
    expect(passes(c)).toBe(false)
  })

  it.each([5, 7])('an enemy die with %i faces is rejected', (n) => {
    const c = config()
    c.combat.engage.enemyDie = Array.from({ length: n }, () => 'miss')
    expect(passes(c)).toBe(false)
  })

  it.each([5, 7])('a threat die with %i faces is rejected', (n) => {
    const c = config()
    c.calendar.threatDice.faces = Array.from({ length: n }, () => 'calm')
    expect(passes(c)).toBe(false)
  })
})

describe('game config numbers', () => {
  const everyOrOff: [string, (c: any, v: number | null) => void][] = [
    ['Forced reveal every (row 63)', (c, v) => (c.clock.forcedRevealEvery = v)],
    ['Spawn ramp every (row 64)', (c, v) => (c.spawn.rampEvery = v)],
    ['Spawn node range (row 70)', (c, v) => (c.spawn.nodeRange = v)],
    ['Max level (18.1)', (c, v) => (c.options.maxLevel = v)],
  ]

  it.each(everyOrOff)('%s takes off (null) or 1, never 0', (_name, set) => {
    for (const [v, ok] of [
      [null, true],
      [1, true],
      [0, false],
    ] as const) {
      const c = config()
      set(c, v)
      expect(passes(c)).toBe(ok)
    }
  })

  it('a survive-rounds milestone at round 0 is rejected', () => {
    const c = config()
    c.milestones.surviveRounds = [0, 5]
    expect(passes(c)).toBe(false)
  })

  it.each<[string, (c: any) => void]>([
    ['an experience step increase', (c) => (c.experience.stepIncrease = 0)],
    ['draft slots', (c) => (c.player.draftSlots = 0)],
    ['Hit damage', (c) => (c.combat.engage.hitDamage = 0)],
    ['Special damage', (c) => (c.combat.engage.specialDamage = 0)],
    ['a Respite heal', (c) => (c.calendar.respite.heal = 0)],
    ['a Respite repair', (c) => (c.calendar.respite.repair = 0)],
  ])('%s of 0 passes', (_name, edit) => {
    const c = config()
    edit(c)
    expect(passes(c)).toBe(true)
  })
})

describe('game config names and ids', () => {
  it('a Sundial day needs a name and a known boon', () => {
    const blank = config()
    blank.calendar.sundial.days[0].name = ''
    expect(passes(blank)).toBe(false)
    const storm = config()
    storm.calendar.sundial.days[0].boon = 'storm'
    expect(passes(storm)).toBe(false)
  })

  it('the deck preset and the Skill milestone must be kebab-case ids', () => {
    const preset = config()
    preset.deck.preset = 'Core Loop'
    expect(passes(preset)).toBe(false)
    const skill = config()
    skill.milestones.skillFired = 'Arcane Rain'
    expect(passes(skill)).toBe(false)
  })
})
