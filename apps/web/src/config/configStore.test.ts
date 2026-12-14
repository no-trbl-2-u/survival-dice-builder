import { defaultContent } from '@survival/content'
import { describe, expect, it } from 'vitest'
import { APP_VERSION } from '../appInfo.ts'
import { newRun } from '../play/run.ts'
import { numberMin, setAt } from './ConfigPage.tsx'
import {
  applyProposalToStore,
  CONFIG_KEY,
  isDirty,
  LEGACY_CONFIG_KEY,
  loadConfig,
  plainMessage,
  resetConfig,
  saveConfig,
  type KeyValue,
} from './configStore.ts'
import {
  CONFIG_VERSION,
  defaultProposals,
  defaultsAt,
  GameConfigSchema,
  proposalsIn,
} from '@survival/content'

/** An in-memory storage. */
function memory(): KeyValue & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  }
}

describe('config store (spec 6)', () => {
  it('applyProposalToStore saves the proposal and keeps the other changes (phase 39)', () => {
    const store = memory()
    expect(saveConfig(store, { ...defaultContent.config, miniatureLimit: 12 })).toEqual([])
    const reveal = defaultProposals[0]
    if (!reveal) throw new Error('no proposals')
    expect(applyProposalToStore(store, reveal)).toEqual([])
    const loaded = loadConfig(store)
    expect(loaded.config.miniatureLimit).toBe(12)
    expect(proposalsIn(loaded.config)).toEqual([reveal])
    expect(loaded.changes).toEqual(expect.arrayContaining(['miniatureLimit']))
  })

  it('a changed config value is used by the next new run', () => {
    const store = memory()
    const changed = setAt(defaultContent.config, ['player', 'maxHealth'], 21)
    expect(saveConfig(store, changed)).toEqual([])
    const { config, custom } = loadConfig(store)
    expect(custom).toBe(true)
    expect(newRun(config, 1).state.players[0]!.health).toBe(21)
  })

  it('an invalid value is not saved and names the field', () => {
    const store = memory()
    const bad = setAt(defaultContent.config, ['combat', 'maxRolls'], 0)
    expect(saveConfig(store, bad)).toEqual([
      { path: 'combat.maxRolls', message: 'Enter a number more than 0.' },
    ])
    expect(store.data.has(CONFIG_KEY)).toBe(false)
  })

  it('problems are in plain words and filed under their field, naming the list item', () => {
    let bad = setAt(defaultContent.config, ['player', 'maxHealth'], '')
    bad = setAt(bad, ['deck', 'presets', 0, 'cards', 0, 'quantity'], 1.5)
    bad = setAt(bad, ['rulings', 'targetTieBreak'], ['player'])
    bad = setAt(bad, ['rulings', 'shopRefill'], 'later')
    expect(saveConfig(memory(), bad)).toEqual([
      { path: 'player.maxHealth', message: 'Enter a number.' },
      { path: 'deck.presets', message: 'Item 1, cards, item 1, quantity: Enter a whole number.' },
      { path: 'rulings.shopRefill', message: 'Use one of: immediate, end-of-turn.' },
      { path: 'rulings.targetTieBreak', message: 'List exactly 4 items.' },
    ])
  })

  it('a name that does not exist is not saved: it would crash the next run', () => {
    const store = memory()
    let bad = setAt(defaultContent.config, ['player', 'starterSkills'], ['strike', 'fireball'])
    bad = setAt(bad, ['deck', 'preset'], 'deck-10-hand-6')
    expect(saveConfig(store, bad)).toEqual([
      { path: 'deck.preset', message: 'No preset with id "deck-10-hand-6"' },
      {
        path: 'player.starterSkills',
        message: 'Item 2: Unknown Skill "fireball" (not in skills.json)',
      },
    ])
    expect(store.data.has(CONFIG_KEY)).toBe(false)
  })

  it('a stored config that names a missing card falls back to the defaults', () => {
    const store = memory()
    const bad = setAt(defaultContent.config, ['deck', 'presets', 0, 'cards', 0, 'card'], 'gone')
    store.setItem(
      CONFIG_KEY,
      JSON.stringify({ version: CONFIG_VERSION, values: bad, changedKeys: [] }),
    )
    expect(loadConfig(store)).toMatchObject({
      config: defaultContent.config,
      custom: false,
      error: 'The saved config is not valid; playing with the standard rules.',
    })
  })

  it('an unknown issue keeps its own text, capitalised', () => {
    expect(plainMessage({ code: 'custom', message: 'must be odd', path: [] })).toBe('Must be odd')
  })

  it('the dirty check and the number minimum read the draft and the schema', () => {
    const changed = setAt(defaultContent.config, ['shop', 'offers'], 4)
    expect(isDirty(defaultContent.config, defaultContent.config)).toBe(false)
    expect(isDirty(changed, defaultContent.config)).toBe(true)
    expect(numberMin(GameConfigSchema.shape.shop.shape.offers)).toBe(1)
    expect(numberMin(GameConfigSchema.shape.rulings.shape.playerPullDistance)).toBe(0)
  })

  it('reset and corrupt storage fall back to the defaults', () => {
    const store = memory()
    store.setItem(CONFIG_KEY, '{oops')
    expect(loadConfig(store)).toMatchObject({
      custom: false,
      error: 'The saved config cannot be read; playing with the standard rules.',
    })
    resetConfig(store)
    expect(loadConfig(store)).toEqual({
      config: defaultContent.config,
      custom: false,
      error: null,
      changes: [],
      updated: [],
    })
  })

  it('saves the version and the changed fields, and lists them on load', () => {
    const store = memory()
    const changed = setAt(defaultContent.config, ['miniatureLimit'], 12)
    expect(saveConfig(store, changed)).toEqual([])
    expect(JSON.parse(store.data.get(CONFIG_KEY) ?? '')).toMatchObject({
      version: CONFIG_VERSION,
      changedKeys: ['miniatureLimit'],
    })
    expect(loadConfig(store)).toMatchObject({
      custom: true,
      changes: ['miniatureLimit'],
      updated: [],
    })
  })

  it('a config saved before versions moves to the new defaults and keeps its own changes', () => {
    const store = memory()
    const old = setAt(defaultsAt(1, defaultContent.config), ['miniatureLimit'], 12)
    store.setItem(LEGACY_CONFIG_KEY, JSON.stringify(old))
    const loaded = loadConfig(store)
    expect(loaded.config).toEqual(setAt(defaultContent.config, ['miniatureLimit'], 12))
    expect(loaded.changes).toEqual(['miniatureLimit'])
    expect(loaded.updated).toEqual([
      'combat.model',
      'combat.moveCostNextToEnemy',
      'deck.preset',
      'deck.presets',
      'experience.firstStep',
      'experience.stepIncrease',
    ])
    expect(saveConfig(store, loaded.config)).toEqual([])
    expect(store.data.has(LEGACY_CONFIG_KEY)).toBe(false)
  })

  it('a stored config without a number version or a changed-field list cannot be read', () => {
    for (const saved of [
      { values: defaultContent.config, changedKeys: [] },
      { version: '2', values: defaultContent.config, changedKeys: [] },
      { version: CONFIG_VERSION, values: defaultContent.config },
      { version: CONFIG_VERSION, values: defaultContent.config, changedKeys: 'miniatureLimit' },
    ]) {
      const store = memory()
      store.setItem(CONFIG_KEY, JSON.stringify(saved))
      expect(loadConfig(store)).toMatchObject({
        config: defaultContent.config,
        custom: false,
        error: 'The saved config cannot be read; playing with the standard rules.',
      })
    }
  })

  it('a versioned save keeps the fields it lists as changed when the defaults move', () => {
    const store = memory()
    store.setItem(
      CONFIG_KEY,
      JSON.stringify({
        version: 1,
        values: defaultsAt(1, defaultContent.config),
        changedKeys: ['combat.model'],
      }),
    )
    const loaded = loadConfig(store)
    expect(loaded.config.combat.model).toBe(defaultsAt(1, defaultContent.config).combat.model)
    expect(loaded.config.combat.model).not.toBe(defaultContent.config.combat.model)
    expect(loaded.updated).not.toContain('combat.model')
    expect(loaded.updated).toContain('deck.preset')
  })

  it('saves the release it was saved with', () => {
    const store = memory()
    expect(saveConfig(store, defaultContent.config)).toEqual([])
    expect(JSON.parse(store.data.get(CONFIG_KEY) ?? '').appVersion).toBe(APP_VERSION)
  })

  it('a value that is not a config at all is filed under "config"', () => {
    expect(saveConfig(memory(), 'nope')).toEqual([
      { path: 'config', message: 'This value has the wrong type.' },
    ])
  })

  it('reset removes a config saved before versions too', () => {
    const store = memory()
    store.setItem(LEGACY_CONFIG_KEY, JSON.stringify(defaultsAt(1, defaultContent.config)))
    resetConfig(store)
    expect(store.data.has(LEGACY_CONFIG_KEY)).toBe(false)
    expect(loadConfig(store).error).toBeNull()
  })

  it('a browser that blocks storage: save reports it and reset does not throw', () => {
    const blocked: KeyValue = {
      getItem: () => null,
      setItem: () => {
        throw new Error('blocked')
      },
      removeItem: () => {
        throw new Error('blocked')
      },
    }
    expect(saveConfig(blocked, defaultContent.config)).toEqual([
      { path: 'config', message: 'This browser does not allow saving.' },
    ])
    expect(() => resetConfig(blocked)).not.toThrow()
  })
})

describe('plainMessage', () => {
  const issue = (fields: Partial<Parameters<typeof plainMessage>[0]>) =>
    plainMessage({ code: 'custom', message: 'zod text', path: [], ...fields })

  it('names the type a wrong value should have', () => {
    expect(issue({ code: 'invalid_type', expected: 'int' })).toBe('Enter a whole number.')
    expect(issue({ code: 'invalid_type', expected: 'number' })).toBe('Enter a number.')
    expect(issue({ code: 'invalid_type', expected: 'array' })).toBe('Enter a list.')
    expect(issue({ code: 'invalid_type', expected: 'string' })).toBe(
      'This value has the wrong type.',
    )
  })

  it('gives a number bound with or without the bound itself', () => {
    const small = { code: 'too_small', origin: 'number', minimum: 1 }
    const big = { code: 'too_big', origin: 'number', maximum: 6 }
    expect(issue({ ...small, inclusive: true })).toBe('Enter a number of 1 or more.')
    expect(issue({ ...small, inclusive: false })).toBe('Enter a number more than 1.')
    expect(issue({ ...big, inclusive: true })).toBe('Enter a number of 6 or less.')
    expect(issue({ ...big, inclusive: false })).toBe('Enter a number less than 6.')
  })

  it('gives a list length as at least, at most or exactly, with 1 item singular', () => {
    expect(issue({ code: 'too_small', origin: 'array', minimum: 1 })).toBe('List at least 1 item.')
    expect(issue({ code: 'too_small', origin: 'array', minimum: 2 })).toBe('List at least 2 items.')
    expect(issue({ code: 'too_big', origin: 'array', maximum: 3 })).toBe('List at most 3 items.')
    expect(issue({ code: 'too_big', origin: 'array', maximum: 1, exact: true })).toBe(
      'List exactly 1 item.',
    )
  })
})
