import { describe, expect, it } from 'vitest'
import rulings from '../../data/rulings.json' with { type: 'json' }
import { defaultRawContent } from '../content.ts'
import { CardDefSchema, CardsFileSchema, DeckEntrySchema } from './cards.ts'
import {
  CombatEffectSchema,
  CombatOptionSchema,
  PrepareEffectSchema,
  SkillEffectSchema,
} from './effects.ts'
import { EnemiesFileSchema } from './enemies.ts'
import { IdSchema, NonNegativeInt, PositiveInt } from './primitives.ts'
import { RulingSchema, RulingsFileSchema } from './rulings.ts'
import { SkillsFileSchema } from './skills.ts'
import { DefenseDefSchema, UpgradesFileSchema, type UpgradeDef } from './structures.ts'

const raw = <T>(file: keyof typeof defaultRawContent): T =>
  structuredClone(defaultRawContent[file]) as T

type RawCard = { id: string; level: number; cost: number; bottom: unknown[] }
const cards = (): RawCard[] => raw<{ cards: RawCard[] }>('cards.json').cards
const starter = (): RawCard => cards().find((c) => c.level === 0)!
const supply = (): RawCard => cards().find((c) => c.level > 0)!

function issues(schema: { safeParse: (v: unknown) => unknown }, value: unknown) {
  const r = schema.safeParse(value) as {
    success: boolean
    error?: { issues: { message: string; path: PropertyKey[] }[] }
  }
  return r.success ? [] : r.error!.issues
}

describe('content id and number primitives', () => {
  it.each(['aimed-shot', 'a', 'tier2', 'x-1-y'])('%s is a kebab-case id', (id) => {
    expect(IdSchema.safeParse(id).success).toBe(true)
  })

  it.each(['-aimed', 'aimed-', 'aimed--shot', 'Aimed-shot', 'aimed shot', 'x aimed-shot', ''])(
    '"%s" is not a kebab-case id',
    (id) => {
      expect(IdSchema.safeParse(id).success).toBe(false)
    },
  )

  it('a positive whole number is 1 or more, never 0, a fraction or negative', () => {
    expect(PositiveInt.safeParse(1).success).toBe(true)
    for (const n of [0, 1.5, -1]) expect(PositiveInt.safeParse(n).success).toBe(false)
  })

  it('a whole number of 0 or more takes 0 but no fraction or negative', () => {
    expect(NonNegativeInt.safeParse(0).success).toBe(true)
    for (const n of [-1, 0.5]) expect(NonNegativeInt.safeParse(n).success).toBe(false)
  })
})

describe('cards (2.6, 2.7, Table 2)', () => {
  it('a starter card that costs currency is rejected on its cost', () => {
    const r = issues(CardDefSchema, { ...starter(), cost: 1 })
    expect(r).toEqual([
      expect.objectContaining({
        message: 'starter cards (level 0) cost 0; supply cards cost currency',
        path: ['cost'],
      }),
    ])
  })

  it('a supply card that costs nothing is rejected on its cost', () => {
    const r = issues(CardDefSchema, { ...supply(), cost: 0 })
    expect(r.map((i) => i.path)).toEqual([['cost']])
  })

  it('a starter card at 0 and a supply card with a cost both pass', () => {
    expect(issues(CardDefSchema, starter())).toEqual([])
    expect(issues(CardDefSchema, supply())).toEqual([])
  })

  it('a card with no Combat effect is rejected', () => {
    const r = issues(CardDefSchema, { ...supply(), bottom: [] })
    expect(r.map((i) => i.message)).toContain('must have at least 1 Combat effect')
  })

  it('a starter deck entry needs at least 1 copy', () => {
    expect(DeckEntrySchema.safeParse({ card: 'strike', quantity: 1 }).success).toBe(true)
    expect(DeckEntrySchema.safeParse({ card: 'strike', quantity: 0 }).success).toBe(false)
  })

  it('a content file with no records is rejected', () => {
    expect(CardsFileSchema.safeParse({ cards: [] }).success).toBe(false)
    expect(SkillsFileSchema.safeParse({ skills: [] }).success).toBe(false)
    expect(EnemiesFileSchema.safeParse({ enemies: [] }).success).toBe(false)
  })
})

describe('defenses and upgrades (11, 12.1, Table 6, Table 7)', () => {
  const barricade = () => raw<{ defenses: Record<string, unknown>[] }>('defenses.json').defenses[0]!

  it('a defense with no level builds from level 1', () => {
    const rest = barricade()
    delete rest.level
    const r = DefenseDefSchema.safeParse(rest)
    expect(r.success && r.data.level).toBe(1)
  })

  const upgrades = (): UpgradeDef[] => raw<{ upgrades: UpgradeDef[] }>('upgrades.json').upgrades

  it('tiers listed out of order still pass', () => {
    const list = upgrades().reverse()
    expect(UpgradesFileSchema.safeParse({ upgrades: list }).success).toBe(true)
  })

  it('a missing Training tier is rejected, and a track with none says none', () => {
    const noTraining2 = upgrades().filter((u) => u.id !== 'training-2')
    expect(issues(UpgradesFileSchema, { upgrades: noTraining2 }).map((i) => i.message)).toEqual([
      'track "training" must have tiers 1, 2, 3 exactly once (found 1, 3)',
    ])
    const shopOnly = upgrades().filter((u) => u.track === 'shop')
    expect(issues(UpgradesFileSchema, { upgrades: shopOnly }).map((i) => i.message)).toEqual([
      'track "training" must have tiers 1, 2, 3 exactly once (found none)',
    ])
  })
})

describe('rulings', () => {
  it('a ruling needs text, a whole positive row and no other keys', () => {
    const ok = { row: 7, ruling: 'A ruling' }
    expect(RulingSchema.safeParse(ok).success).toBe(true)
    expect(RulingSchema.safeParse({ ...ok, ruling: '' }).success).toBe(false)
    for (const row of [0, 1.5]) expect(RulingSchema.safeParse({ ...ok, row }).success).toBe(false)
    expect(RulingSchema.safeParse({ ...ok, note: 'x' }).success).toBe(false)
  })

  it('the shipped rulings pass', () => {
    expect(RulingsFileSchema.safeParse(rulings).success).toBe(true)
  })
})

describe('card and Skill effects (6.7, 7.8, Table 2, Table 3)', () => {
  const counts: [string, { safeParse: (v: unknown) => { success: boolean } }, object, string][] = [
    ['Prepare move', PrepareEffectSchema, { kind: 'move' }, 'hexes'],
    ['Prepare gather', PrepareEffectSchema, { kind: 'gather' }, 'amount'],
    ['Prepare build', PrepareEffectSchema, { kind: 'build' }, 'times'],
    ['Prepare rest', PrepareEffectSchema, { kind: 'rest' }, 'amount'],
    ['Combat damage', CombatEffectSchema, { kind: 'damage' }, 'amount'],
    ['Combat extra die', CombatEffectSchema, { kind: 'extraDie' }, 'dice'],
    ['Combat option move', CombatOptionSchema, { kind: 'move' }, 'hexes'],
    ['Combat option repair', CombatOptionSchema, { kind: 'repair' }, 'amount'],
    ['Skill ignore hit', SkillEffectSchema, { kind: 'ignoreHit' }, 'hits'],
  ]

  it.each(counts)('%s takes a count of 1 but not 0', (_name, schema, base, field) => {
    expect(schema.safeParse({ ...base, [field]: 1 }).success).toBe(true)
    expect(schema.safeParse({ ...base, [field]: 0 }).success).toBe(false)
  })

  it('a build effect may write a cost reduction of 0', () => {
    expect(PrepareEffectSchema.parse({ kind: 'build', costReduction: 0 })).toEqual({
      kind: 'build',
      level: 1,
      costReduction: 0,
      times: 1,
    })
  })

  it('a Skill damage effect needs a range of 1 or more and targets one or each enemy', () => {
    const ok = { kind: 'damage', amount: 2, range: 1, target: 'one' }
    expect(SkillEffectSchema.safeParse(ok).success).toBe(true)
    expect(SkillEffectSchema.safeParse({ ...ok, target: 'each' }).success).toBe(true)
    expect(SkillEffectSchema.safeParse({ ...ok, range: 0 }).success).toBe(false)
    expect(SkillEffectSchema.safeParse({ ...ok, target: 'all' }).success).toBe(false)
  })
})
