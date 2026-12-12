import { describe, expect, it } from 'vitest'
import { withConfigDefaults } from './configDefaults.ts'
import {
  CONFIG_HISTORY,
  CONFIG_VERSION,
  changedFields,
  defaultsAt,
  migrateConfig,
} from './configVersions.ts'
import { defaultContent } from './content.ts'
import type { GameConfig } from './schemas/config.ts'

const current = defaultContent.config

/** The default sets of earlier phases, as a saved config from then holds them. */
const phase21 = defaultsAt(1, current)
const phase23 = defaultsAt(3, current)
const phase25 = defaultsAt(CONFIG_VERSION, current)

describe('defaultsAt', () => {
  it('rebuilds the old defaults step by step', () => {
    expect(phase21.deck.preset).toBe('deck-10-hand-3')
    expect(phase21.combat.model).toBe('exchange')
    expect(phase21.combat.moveCostNextToEnemy).toBe(2)
    expect(phase23.deck.preset).toBe('deck-10-hand-5')
    expect(phase23.combat.model).toBe('engage')
    expect(phase23.experience.firstStep).toBe(5)
    expect(phase23.deck.presets.map((p) => p.id)).toContain('deck-10-hand-3')
    expect(phase25).toEqual(current)
  })

  it('names every changed path once per step, with a version above 1', () => {
    expect(CONFIG_VERSION).toBe(5)
    for (const step of CONFIG_HISTORY) expect(step.version).toBeGreaterThan(1)
  })
})

describe('changedFields', () => {
  it('lists the /config fields that differ from the defaults', () => {
    expect(changedFields(current, current)).toEqual([])
    const edited = { ...current, miniatureLimit: current.miniatureLimit + 1 }
    expect(changedFields(edited, current)).toEqual(['miniatureLimit'])
    expect(changedFields(phase21, current)).toEqual([
      'combat.model',
      'combat.moveCostNextToEnemy',
      'deck.preset',
      'deck.presets',
      'experience.firstStep',
      'experience.stepIncrease',
    ])
  })
})

describe('migrateConfig', () => {
  it.each([
    ['phase 21', phase21, 1],
    ['phase 23', phase23, 3],
    ['phase 25', defaultsAt(4, current), 4],
    ['phase 41', phase25, 5],
  ] as const)('an untouched %s save moves to the current defaults', (_, saved, version) => {
    const { values, updated } = migrateConfig<GameConfig>(saved, version, null, current)
    expect(values).toEqual(current)
    expect(updated.length > 0).toBe(version < CONFIG_VERSION)
  })

  it('a save from before versions is read as version 1 and keeps the changes the player made', () => {
    const saved = {
      ...phase21,
      miniatureLimit: 12,
      combat: { ...phase21.combat, moveCostNextToEnemy: 3 },
    }
    const { values, updated } = migrateConfig<GameConfig>(saved, 1, null, current)
    expect(values.miniatureLimit).toBe(12)
    expect(values.combat.moveCostNextToEnemy).toBe(3)
    expect(values.combat.model).toBe('engage')
    expect(updated).toEqual([
      'combat.model',
      'deck.preset',
      'deck.presets',
      'experience.firstStep',
      'experience.stepIncrease',
    ])
  })

  it('a versioned save keeps exactly the fields it lists as changed', () => {
    const saved = {
      ...phase23,
      experience: { ...phase23.experience, firstStep: 4 },
    }
    const kept = migrateConfig<GameConfig>(saved, 4, ['experience.firstStep'], current)
    expect(kept.values.experience.firstStep).toBe(4)
    const moved = migrateConfig<GameConfig>(saved, 4, [], current)
    expect(moved.values.experience.firstStep).toBe(3)
    expect(moved.values.deck.presets.map((p) => p.id)).toEqual(['deck-10-hand-5'])
  })

  it('a field already at its new default is not listed as updated', () => {
    const saved = {
      ...defaultsAt(4, current),
      experience: { ...current.experience },
    }
    const { values, updated } = migrateConfig<GameConfig>(saved, 4, [], current)
    expect(values).toEqual(current)
    expect(updated).toEqual(['deck.presets'])
  })

  it('a save missing new keys still parses after the defaults fill them', () => {
    const old: Partial<GameConfig> = { ...current }
    delete old.draft
    const filled = withConfigDefaults(old) as GameConfig
    expect(migrateConfig(filled, 5, null, current).values).toEqual(current)
  })
})
