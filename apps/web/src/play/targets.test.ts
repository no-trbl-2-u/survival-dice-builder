import { botChoice } from '@survival/bot'
import { defaultContent } from '@survival/content'
import {
  applyAction,
  createGame,
  legalActions,
  type Action,
  type GameState,
} from '@survival/engine'
import { describe, expect, it } from 'vitest'
import { newRun, reduceRun } from './run.ts'
import {
  chosenDice,
  COVERED,
  firstOf,
  fitsNoSkill,
  hexTargets,
  placementsFor,
  planPlacement,
} from './targets.ts'

const config = defaultContent.config

describe('reduceRun', () => {
  it('keeps the action list and the engine state in step', () => {
    const reduce = reduceRun
    const start = newRun(config, 5)
    const action = legalActions(start.state)[0]!
    const next = reduce(start, { kind: 'act', action, at: 0 })
    expect(next.actions).toEqual([action])
    expect(next.state).toEqual(applyAction(start.state, action).state)
    expect(reduce(next, { kind: 'new', config, seed: 9, players: 1, at: 0 }).actions).toEqual([])
  })
})

describe('targets', () => {
  it('groups start hexes, steps, and builds by hex', () => {
    const legal: Action[] = [
      { type: 'placeFigure', q: 2, r: 1 },
      { type: 'moveTo', q: 1, r: 0 },
      { type: 'build', defense: 'tower', q: 1, r: 0 },
      { type: 'build', defense: 'barricade', q: 1, r: 0 },
    ]
    const t = hexTargets(legal)
    expect(t.get('2,1')?.start).toEqual(legal[0])
    expect(t.get('1,0')?.move).toEqual(legal[1])
    expect(t.get('1,0')?.builds).toHaveLength(2)
  })

  it('keeps every action on a hex whatever order they come in, with its q and r', () => {
    const legal: Action[] = [
      { type: 'build', defense: 'tower', q: 3, r: -1 },
      { type: 'moveTo', q: 3, r: -1 },
      { type: 'placeFigure', q: 3, r: -1 },
    ]
    const t = hexTargets(legal).get('3,-1')
    expect(t).toEqual({
      key: '3,-1',
      q: 3,
      r: -1,
      builds: [legal[0]],
      move: legal[1],
      start: legal[2],
    })
    const reversed = hexTargets([...legal].reverse()).get('3,-1')
    expect(reversed).toEqual(t)
  })

  it('the first action of a type is the first in the legal list', () => {
    const legal: Action[] = [
      { type: 'moveTo', q: 1, r: 0 },
      { type: 'moveTo', q: 0, r: 1 },
    ]
    expect(firstOf(legal, 'moveTo')).toEqual(legal[0])
    expect(firstOf(legal, 'roll')).toBeUndefined()
  })

  it('finds the placements of 1 die and the first action of a type', () => {
    const legal: Action[] = [
      { type: 'confirmAssignment' },
      { type: 'assignDie', die: 0, skill: 'strike', use: 0, slot: 0, asFace: 'Sword' },
      { type: 'assignDie', die: 1, skill: 'shot', use: 0, slot: 0, asFace: 'Bow' },
    ]
    expect(placementsFor(legal, 1)).toEqual([legal[2]])
    expect(firstOf(legal, 'confirmAssignment')).toEqual(legal[0])
  })

  it('chosen dice are only the picked dice that still fit a Skill; nothing before a pick', () => {
    const legal: Action[] = [
      { type: 'assignDie', die: 0, skill: 'strike', use: 0, slot: 0, asFace: 'Sword' },
      { type: 'assignDie', die: 2, skill: 'strike', use: 0, slot: 0, asFace: 'Sword' },
    ]
    expect(chosenDice(legal, null)).toEqual([])
    expect(chosenDice(legal, [2, 1, 0])).toEqual([2, 0])
  })

  it('every action type of a new run has a dedicated control or a map target', () => {
    const s = createGame(config, 1)
    for (const a of legalActions(s))
      expect(COVERED.has(a.type) || a.type === 'placeFigure').toBe(true)
  })
})

/** A Combat v3 engagement in its assign step, with Cleave (Sword + Sword) and 3 dice set. */
function engagementWith(faces: readonly string[]): GameState {
  const cfg = {
    ...config,
    player: { ...config.player, startingDice: 3, starterSkills: ['cleave', 'strike'] },
    combat: { ...config.combat, model: 'engage' as const },
  }
  let s = createGame(cfg, 4)
  for (let i = 0; i < 2000 && s.exchange?.step !== 'assign'; i++) {
    const engage = legalActions(s).find((a) => a.type === 'engage')
    const stop = legalActions(s).find((a) => a.type === 'stopRolling')
    s = applyAction(s, stop ?? engage ?? botChoice(s)!).state
  }
  const ex = s.exchange!
  return {
    ...s,
    exchange: { ...ex, dice: ex.dice.map((d, i) => ({ ...d, face: faces[i] ?? d.face })) },
  } as GameState
}

describe('planPlacement (several dice on 1 Skill)', () => {
  it('puts 2 Swords on Cleave in 2 legal steps; the Skill then fires', () => {
    const s = engagementWith(['Sword', 'Wand', 'Sword'])
    const plan = planPlacement(s, 'cleave', [0, 2])
    expect(plan?.map((a) => [a.die, a.slot])).toEqual([
      [0, 0],
      [2, 1],
    ])
    const first = applyAction(s, plan![0]!).state
    const { events } = applyAction(first, plan![1]!)
    expect(events).toContainEqual(expect.objectContaining({ type: 'skillFired', skill: 'cleave' }))
  })

  it('is null when the chosen dice do not all fit that Skill', () => {
    const s = engagementWith(['Sword', 'Wand', 'Sword'])
    expect(planPlacement(s, 'cleave', [0, 1])).toBeNull()
    expect(planPlacement(s, 'cleave', [])).toBeNull()
  })

  it('places every die on the Skill asked for, even when another Skill takes it first', () => {
    const s = engagementWith(['Sword', 'Wand', 'Sword'])
    const plan = planPlacement(s, 'strike', [0, 2])
    expect(plan?.map((a) => [a.die, a.skill, a.use])).toEqual([
      [0, 'strike', 0],
      [2, 'strike', 1],
    ])
  })

  it('1 die fits a 1-face Skill', () => {
    const s = engagementWith(['Sword', 'Wand', 'Sword'])
    expect(planPlacement(s, 'strike', [2])?.map((a) => a.die)).toEqual([2])
  })
})

describe('fitsNoSkill (the chosen dice fit no Skill together)', () => {
  it('is true for a Sword and a Wand: Cleave wants 2 Swords, Strike takes 1 die', () => {
    const s = engagementWith(['Sword', 'Wand', 'Sword'])
    expect(fitsNoSkill(s, [0, 1])).toBe(true)
  })

  it('is false when some Skill takes the dice, or when no die is chosen', () => {
    const s = engagementWith(['Sword', 'Wand', 'Sword'])
    expect(fitsNoSkill(s, [0, 2])).toBe(false)
    expect(fitsNoSkill(s, [2])).toBe(false)
    expect(fitsNoSkill(s, [])).toBe(false)
  })

  it('is false when only 1 of the Skills takes the dice', () => {
    const s = engagementWith(['Sword', 'Wand', 'Sword'])
    const player = s.players[0]!
    const withMend = { ...s, players: [{ ...player, skills: [...player.skills, 'mend'] }] }
    expect(fitsNoSkill(withMend as GameState, [1])).toBe(false)
  })

  it("reads the current player's Skills, not the first player's", () => {
    const s = engagementWith(['Sword', 'Wand', 'Sword'])
    const player = s.players[0]!
    const second = { ...s, current: 1, players: [{ ...player, skills: [] }, player] }
    expect(fitsNoSkill(second as GameState, [0])).toBe(false)
  })
})
