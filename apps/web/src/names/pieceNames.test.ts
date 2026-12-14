import { botChoice } from '@survival/bot'
import { defaultContent, type GameConfig } from '@survival/content'
import { legalActions, type Axial, type GameState } from '@survival/engine'
import { describe, expect, it } from 'vitest'
import { presetName } from '../config/ConfigPage.tsx'
import { describeAction } from '../debug/describeAction.ts'
import { hexTitle } from '../map/places.ts'
import { describeEvent } from '../play/describeEvent.ts'
import { nextStep, towerTargetLabel } from '../play/nextStep.ts'
import { newRun, step } from '../play/run.ts'
import {
  baseCentre,
  defenseNameFromBase,
  enemyKind,
  enemyName,
  enemyNameFromBase,
  ENGINE_ID,
  kindFromBase,
  onMap,
} from './pieceNames.ts'

const config = defaultContent.config

/** A state with two grunts the same distance and direction from the player, and one Tower. */
function twoGrunts(): GameState {
  const s = newRun(config, 1).state
  const base = baseCentre(s.map)
  const at = (dq: number, dr: number): Axial => ({ q: base.q + dq, r: base.r + dr })
  return {
    ...s,
    players: s.players.map((p) => ({ ...p, hex: base })),
    enemies: [
      { id: 'e7', kind: 'grunt', health: 2, hex: at(2, -1) },
      { id: 'e3', kind: 'grunt', health: 2, hex: at(2, -1) },
      { id: 'e9', kind: 'grunt', health: 2, hex: at(-1, 0) },
    ],
    defenses: [{ id: 'd1', kind: 'tower', hex: at(0, -1), health: 3, builder: 'p1' }],
  }
}

describe('piece names', () => {
  it('names an enemy by kind and place, with an ordinal only for two that read the same', () => {
    const s = twoGrunts()
    const from = baseCentre(s.map)
    expect(enemyName(s, 'e3', from)).toMatch(/^grunt, 2 hexes .+ \(1\)$/)
    expect(enemyName(s, 'e7', from)).toMatch(/^grunt, 2 hexes .+ \(2\)$/)
    expect(enemyName(s, 'e9', from)).toBe('grunt, 1 hex north-west')
    expect(enemyName(s, 'gone', from)).toBe('enemy')
  })

  it('names log pieces from the base center', () => {
    const s = twoGrunts()
    expect(enemyNameFromBase(s, 'e9')).toBe('grunt 1 hex north-west of the base center')
    expect(defenseNameFromBase(s, 'd1')).toBe('Tower 1 hex north of the base center')
    expect(defenseNameFromBase(s, 'gone')).toBe('a defense')
  })

  it('/debug labels keep the engine id; /play labels never show it', () => {
    const s = twoGrunts()
    const target = { type: 'chooseTarget', enemy: 'e9' } as const
    expect(describeAction(target, s)).not.toMatch(ENGINE_ID)
    expect(describeAction(target, s, { ids: true })).toContain('[e9]')
  })

  it('/config names presets by place and deck, not by id', () => {
    const presets = config.deck.presets
    expect(presets.map(presetName).join(' ')).not.toMatch(ENGINE_ID)
    expect(presetName(presets[0]!, 0)).toMatch(/^Preset 1: \d+ cards, hand of \d+$/)
  })

  it('/config says "1 card" for a one-card preset', () => {
    const one = { id: 'one', handSize: 1, cards: [{ card: 'c', quantity: 1 }] }
    expect(presetName(one, 1)).toBe('Preset 2: 1 card, hand of 1')
  })
})

/** Every line of player text a /play state produces: choices, banner, log, map titles. */
function playerText(state: GameState): string[] {
  const legal = legalActions(state)
  const towers = legal.flatMap((a) =>
    a.type === 'chooseTowerTarget' ? [towerTargetLabel(state, a)] : [],
  )
  const hexes = [...state.enemies.map((e) => e.hex), ...state.defenses.map((d) => d.hex)]
  const banner = nextStep(state, legal)
  return [
    ...legal.map((a) => describeAction(a, state)),
    ...towers,
    banner.phase,
    banner.step,
    ...state.log.slice(-60).map((e) => describeEvent(e, state)),
    ...hexes.map((h) => hexTitle(state, h)),
  ]
}

describe('no engine ids in /play text', () => {
  const runs: [string, GameConfig, number][] = [
    ['engagements', config, 1],
    ['engagements', config, 7],
    ['exchanges', { ...config, combat: { ...config.combat, model: 'exchange' } }, 3],
    ['co-op', config, 5],
  ]
  it.each(runs)(
    'a seeded %s run never shows an id',
    (_, cfg, seed) => {
      let run = newRun(cfg, seed, seed === 5 ? 2 : 1)
      const leaks = new Set<string>()
      for (let i = 0; i < 3000 && run.state.phase !== 'ended'; i++) {
        if (i % 7 === 0)
          for (const line of playerText(run.state)) if (ENGINE_ID.test(line)) leaks.add(line)
        const action = botChoice(run.state)
        if (!action) break
        run = step(run, action)
      }
      expect([...leaks].slice(0, 5)).toEqual([])
    },
    60_000,
  )
})

describe('piece names: pieces off the map, the base center and the id pattern', () => {
  const at = (s: GameState, dq: number, dr: number): Axial => {
    const base = baseCentre(s.map)
    return { q: base.q + dq, r: base.r + dr }
  }

  it('names an enemy gone from the map by its kind from the log, first entry first', () => {
    const s = twoGrunts()
    const hex = at(s, 1, 0)
    const log = [
      { type: 'enemySpawned', rule: '10.1', enemy: 'e20', kind: 'grunt', hex },
      { type: 'eliteReplaced', rule: '10.5', grunt: 'e20', elite: 'e21', hex },
      { type: 'enemyDefeated', rule: '7.8', enemy: 'e21', kind: 'grunt' },
      { type: 'enemyDefeated', rule: '7.8', enemy: 'e22', kind: 'brute' },
    ] as unknown as GameState['log']
    const n = { ...s, log }
    expect(enemyName(n, 'e20', hex)).toBe('grunt')
    expect(enemyName(n, 'e21', hex)).toBe('elite')
    expect(enemyNameFromBase(n, 'e22')).toBe('brute')
    expect(enemyKind(n, 'e22')).toBe('brute')
    expect(enemyKind(n, 'e99')).toBe('enemy')
    expect(enemyNameFromBase(n, 'e99')).toBe('enemy')
  })

  it('takes an enemy on the map over the log', () => {
    const s = twoGrunts()
    const log = [
      { type: 'enemyDefeated', rule: '7.8', enemy: 'e9', kind: 'brute' },
    ] as unknown as GameState['log']
    expect(enemyKind({ ...s, log }, 'e9')).toBe('grunt')
    expect(enemyKind({ content: s.content }, 'e9')).toBe('enemy')
  })

  it('says "on your hex" and "at the base center" for a piece on that hex', () => {
    const s = twoGrunts()
    const base = baseCentre(s.map)
    const enemies = [{ id: 'e5', kind: 'grunt', health: 2, hex: base }]
    expect(enemyName({ ...s, enemies }, 'e5', base)).toBe('grunt, on your hex')
    expect(enemyNameFromBase({ ...s, enemies }, 'e5')).toBe('grunt at the base center')
    expect(kindFromBase(s, 'Tower', at(s, -1, 0))).toBe('Tower 1 hex north-west of the base center')
  })

  it('numbers two pieces that read the same in id order, e9 before e10', () => {
    const s = twoGrunts()
    const hex = at(s, 2, -1)
    const enemies = [
      { id: 'e10', kind: 'grunt', health: 2, hex },
      { id: 'e9', kind: 'grunt', health: 2, hex },
    ]
    const n = { ...s, enemies }
    expect(enemyNameFromBase(n, 'e9')).toMatch(/ \(1\)$/)
    expect(enemyNameFromBase(n, 'e10')).toMatch(/ \(2\)$/)
  })

  it('names a destroyed defense where the log built it, and an unknown kind by its id', () => {
    const s = twoGrunts()
    const log = [
      {
        type: 'defenseBuilt',
        rule: '8.1',
        player: 'p1',
        defense: 'd4',
        kind: 'tower',
        hex: at(s, 0, 1),
        cost: 2,
      },
      {
        type: 'defenseBuilt',
        rule: '8.1',
        player: 'p1',
        defense: 'd5',
        kind: 'moat',
        hex: at(s, 0, 1),
        cost: 2,
      },
    ] as unknown as GameState['log']
    const n = { ...s, defenses: [], log }
    expect(defenseNameFromBase(n, 'd4')).toBe('Tower 1 hex south of the base center')
    expect(defenseNameFromBase(n, 'd5')).toBe('moat 1 hex south of the base center')
    const odd = [{ id: 'd6', kind: 'moat', hex: baseCentre(s.map), health: 1, builder: 'p1' }]
    expect(defenseNameFromBase({ ...s, defenses: odd }, 'd6')).toBe('moat at the base center')
  })

  it('falls back to the origin before there is a base, and knows which hexes are on the map', () => {
    const s = twoGrunts()
    expect(baseCentre(undefined)).toEqual({ q: 0, r: 0 })
    expect(baseCentre({ ...s.map, hexes: {} })).toEqual({ q: 0, r: 0 })
    const baseHex = Object.values(s.map.hexes).find((h) => h.site === 'base')!
    const moved = { ...s.map, hexes: { '0,0': { ...baseHex, site: null }, '3,-2': baseHex } }
    expect(baseCentre(moved)).toEqual({ q: 3, r: -2 })
    expect(onMap(s, baseCentre(s.map))).toBe(true)
    expect(onMap(s, { q: 999, r: 999 })).toBe(false)
    expect(onMap({ content: s.content }, baseCentre(s.map))).toBe(false)
  })

  it('the id pattern catches engine ids and nothing else', () => {
    for (const id of ['e3', 'd2', 'c14', 'p1', 'preset-2', 'hit e3.']) expect(id).toMatch(ENGINE_ID)
    for (const word of ['e', 'level3', 'p', 'preset', 'x1', '3e', 'grunt (2)'])
      expect(word).not.toMatch(ENGINE_ID)
  })
})
