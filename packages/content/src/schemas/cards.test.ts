import { describe, expect, it } from 'vitest'
import cardsJson from '../../data/cards.json' with { type: 'json' }
import skillsJson from '../../data/skills.json' with { type: 'json' }
import { CardDefSchema, CardsFileSchema, DeckEntrySchema } from './cards.ts'
import { SkillDefSchema, SkillsFileSchema } from './skills.ts'

type Rec = Record<string, unknown>

const sprint = (): Rec => structuredClone(cardsJson.cards.find((c) => c.id === 'sprint')!)
const strike = (): Rec => structuredClone(skillsJson.skills.find((s) => s.id === 'strike')!)
const without = (r: Rec, key: string): Rec =>
  Object.fromEntries(Object.entries(r).filter(([k]) => k !== key))

const passes = (schema: { safeParse: (v: unknown) => { success: boolean } }, v: unknown) =>
  schema.safeParse(v).success

describe('card schema edges (2.6, 2.7, Table 2, Table 8)', () => {
  it('the shipped cards pass', () => {
    expect(passes(CardsFileSchema, cardsJson)).toBe(true)
  })

  it('a card name must not be blank', () => {
    expect(passes(CardDefSchema, { ...sprint(), name: '' })).toBe(false)
  })

  it('a supply card level is 1, 2 or 3, never 4 or a fraction', () => {
    for (const level of [1, 2, 3]) expect(passes(CardDefSchema, { ...sprint(), level })).toBe(true)
    for (const level of [4, 1.5, -1]) {
      expect(passes(CardDefSchema, { ...sprint(), level })).toBe(false)
    }
  })

  it('a card cost is a whole number of 0 or more', () => {
    for (const cost of [-1, 2.5]) expect(passes(CardDefSchema, { ...sprint(), cost })).toBe(false)
  })

  it('the Combat options are optional, but a card that lists them lists at least one', () => {
    expect(passes(CardDefSchema, without(sprint(), 'combat'))).toBe(true)
    expect(passes(CardDefSchema, { ...sprint(), combat: [] })).toBe(false)
  })

  it('a starter deck entry names a kebab-case card id', () => {
    expect(passes(DeckEntrySchema, { card: 'starter-move', quantity: 2 })).toBe(true)
    expect(passes(DeckEntrySchema, { card: 'Starter Move', quantity: 2 })).toBe(false)
  })
})

describe('Skill schema edges (7.8, Table 3, Table 9)', () => {
  it('the shipped Skills pass', () => {
    expect(passes(SkillsFileSchema, skillsJson)).toBe(true)
  })

  it('a Skill id must be kebab-case', () => {
    expect(passes(SkillDefSchema, { ...strike(), id: 'Strike' })).toBe(false)
  })

  it('a Skill name must not be blank', () => {
    expect(passes(SkillDefSchema, { ...strike(), name: '' })).toBe(false)
  })

  it('a Skill level is 0 to 3, never 4 or a fraction', () => {
    for (const level of [0, 1, 2, 3]) {
      expect(passes(SkillDefSchema, { ...strike(), level })).toBe(true)
    }
    for (const level of [4, 0.5, -1]) {
      expect(passes(SkillDefSchema, { ...strike(), level })).toBe(false)
    }
  })

  it.each(['Star', 'Blank'])('a Skill never needs a %s face', (face) => {
    expect(passes(SkillDefSchema, { ...strike(), faces: [face] })).toBe(false)
    expect(passes(SkillDefSchema, { ...strike(), faces: ['Sword', face] })).toBe(false)
  })
})
