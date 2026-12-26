import { describe, expect, it } from 'vitest'
import enemiesJson from '../../data/enemies.json' with { type: 'json' }
import { EnemiesFileSchema, EnemyDefSchema } from './enemies.ts'

type Rec = Record<string, unknown>

const grunt = (): Rec => structuredClone(enemiesJson.enemies.find((e) => e.id === 'grunt')!)

const passes = (schema: { safeParse: (v: unknown) => { success: boolean } }, v: unknown) =>
  schema.safeParse(v).success

describe('enemy schema edges (9.6, 7.11, Table 5)', () => {
  it('the shipped enemies pass', () => {
    expect(passes(EnemiesFileSchema, enemiesJson)).toBe(true)
  })

  it('an enemies file with one enemy passes', () => {
    expect(passes(EnemiesFileSchema, { enemies: [grunt()] })).toBe(true)
  })

  it('an enemy id must be kebab-case and its name not blank', () => {
    expect(passes(EnemyDefSchema, { ...grunt(), id: 'Grunt' })).toBe(false)
    expect(passes(EnemyDefSchema, { ...grunt(), name: '' })).toBe(false)
  })

  it.each(['health', 'dice'])('an enemy %s takes 1 but not 0 or a fraction', (field) => {
    expect(passes(EnemyDefSchema, { ...grunt(), [field]: 1 })).toBe(true)
    expect(passes(EnemyDefSchema, { ...grunt(), [field]: 0 })).toBe(false)
    expect(passes(EnemyDefSchema, { ...grunt(), [field]: 1.5 })).toBe(false)
  })

  it.each(['siege', 'experience', 'currency'])(
    'an enemy %s takes 0 but not -1 or a fraction',
    (field) => {
      expect(passes(EnemyDefSchema, { ...grunt(), [field]: 0 })).toBe(true)
      expect(passes(EnemyDefSchema, { ...grunt(), [field]: -1 })).toBe(false)
      expect(passes(EnemyDefSchema, { ...grunt(), [field]: 0.5 })).toBe(false)
    },
  )

  it.each(['id', 'name', 'health', 'dice', 'siege', 'experience', 'currency'])(
    'an enemy without its %s is rejected',
    (field) => {
      const e = Object.fromEntries(Object.entries(grunt()).filter(([k]) => k !== field))
      expect(passes(EnemyDefSchema, e)).toBe(false)
    },
  )
})
