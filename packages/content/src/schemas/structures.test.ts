import { describe, expect, it } from 'vitest'
import defensesJson from '../../data/defenses.json' with { type: 'json' }
import upgradesJson from '../../data/upgrades.json' with { type: 'json' }
import {
  DefenseDefSchema,
  DefensesFileSchema,
  UpgradeDefSchema,
  UpgradesFileSchema,
} from './structures.ts'

type Rec = Record<string, unknown>

const tower = (): Rec => structuredClone(defensesJson.defenses.find((d) => d.id === 'tower')!)
const barricade = (): Rec =>
  structuredClone(defensesJson.defenses.find((d) => d.id === 'barricade')!)
const shop1 = (): Rec => structuredClone(upgradesJson.upgrades.find((u) => u.id === 'shop-1')!)

const passes = (schema: { safeParse: (v: unknown) => { success: boolean } }, v: unknown) =>
  schema.safeParse(v).success

describe('defense schema edges (12, 12.1, 12.3, Table 7)', () => {
  it('the shipped defenses pass', () => {
    expect(passes(DefensesFileSchema, defensesJson)).toBe(true)
  })

  it('a defenses file with no defenses is rejected', () => {
    expect(passes(DefensesFileSchema, { defenses: [] })).toBe(false)
  })

  it('a defense id must be kebab-case and its name not blank', () => {
    expect(passes(DefenseDefSchema, { ...tower(), id: 'Tower' })).toBe(false)
    expect(passes(DefenseDefSchema, { ...tower(), name: '' })).toBe(false)
  })

  it.each(['level', 'cost', 'health'])('a defense %s takes 1 but not 0', (field) => {
    expect(passes(DefenseDefSchema, { ...tower(), [field]: 1 })).toBe(true)
    expect(passes(DefenseDefSchema, { ...tower(), [field]: 0 })).toBe(false)
  })

  it('a defense cost is a whole number', () => {
    expect(passes(DefenseDefSchema, { ...tower(), cost: 2.5 })).toBe(false)
  })

  it('a defense must say whether it blocks enemies and what it attacks with', () => {
    const noBlocks = barricade()
    delete noBlocks.blocksEnemies
    expect(passes(DefenseDefSchema, noBlocks)).toBe(false)
    const noAttack = barricade()
    delete noAttack.attack
    expect(passes(DefenseDefSchema, noAttack)).toBe(false)
  })

  it.each(['damage', 'range'])('a Tower attack %s takes 1 but not 0', (field) => {
    const t = tower()
    const attack = t.attack as Rec
    expect(passes(DefenseDefSchema, { ...t, attack: { ...attack, [field]: 1 } })).toBe(true)
    expect(passes(DefenseDefSchema, { ...t, attack: { ...attack, [field]: 0 } })).toBe(false)
  })
})

describe('upgrade schema edges (11, 11.4, Table 6)', () => {
  it('the shipped upgrades pass', () => {
    expect(passes(UpgradesFileSchema, upgradesJson)).toBe(true)
  })

  it('an upgrade id must be kebab-case and its name not blank', () => {
    expect(passes(UpgradeDefSchema, { ...shop1(), id: 'Shop 1' })).toBe(false)
    expect(passes(UpgradeDefSchema, { ...shop1(), name: '' })).toBe(false)
  })

  it('an upgrade is on the shop or training track only', () => {
    expect(passes(UpgradeDefSchema, { ...shop1(), track: 'training' })).toBe(true)
    expect(passes(UpgradeDefSchema, { ...shop1(), track: 'forge' })).toBe(false)
  })

  it.each(['tier', 'opensLevel'])('an upgrade %s is 1, 2 or 3', (field) => {
    for (const v of [1, 2, 3])
      expect(passes(UpgradeDefSchema, { ...shop1(), [field]: v })).toBe(true)
    for (const v of [0, 4]) expect(passes(UpgradeDefSchema, { ...shop1(), [field]: v })).toBe(false)
  })

  it('an upgrade cost takes 1 but not 0', () => {
    expect(passes(UpgradeDefSchema, { ...shop1(), cost: 1 })).toBe(true)
    expect(passes(UpgradeDefSchema, { ...shop1(), cost: 0 })).toBe(false)
  })
})
