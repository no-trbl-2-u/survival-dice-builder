import { defaultContent, type GameConfig } from '@survival/content'
import { describe, expect, it } from 'vitest'
import { exchangeConfig } from './helpers/exchangeConfig.ts'
import {
  applyAction,
  createGame,
  deserialize,
  legalActions,
  sameAction,
  serialize,
  type Action,
  type GameState,
} from '../src/index.ts'
import { noSpawns } from './helpers/fixtures.ts'
import { scriptedChoice, walk } from './helpers/policy.ts'

/** Exchange walk-throughs (Spec v1 7.8): engagements are the default since phase 23. */
const config = exchangeConfig

/** A new run with the figure placed on the base centre: round 1 Prepare. */
function started(seed: number, cfg: GameConfig = config): GameState {
  const s = createGame(cfg, seed)
  return applyAction(s, legalActions(s)[0]!).state
}

/** A grunt next to the base hex, where the player starts. */
const nearGrunt = (id = 'e1') => ({
  id,
  kind: 'grunt',
  health: 2,
  hex: { q: 1, r: 0 },
})

/** A started run whose only enemy is a grunt next to the player. */
const withGrunt = (seed: number) => ({ ...noSpawns(started(seed)), enemies: [nearGrunt()] })

/** Plays scripted actions until `stop` holds. */
function until(state: GameState, stop: (s: GameState) => boolean): GameState {
  return walk(state, scriptedChoice, stop).states.at(-1)!
}

describe('createGame (section 4)', () => {
  it('4 same config and seed give the same run', () => {
    expect(serialize(createGame(config, 7))).toBe(serialize(createGame(config, 7)))
    expect(serialize(createGame(config, 7))).not.toBe(serialize(createGame(config, 8)))
  })

  it('4.13 a new game starts at round 1', () => {
    expect(createGame(config, 1).round).toBe(1)
  })

  it('4.1, core loop v2 places the Base tile alone and waits for the start hex', () => {
    const s = createGame(config, 1)
    expect(s.phase).toBe('setup')
    expect(s.map.tiles).toEqual([
      { tile: 'broken-village', center: { q: 0, r: 0 }, revealedRound: 0 },
    ])
    expect(s.unplaced).toEqual(['p1'])
    expect(legalActions(s)).toHaveLength(7)
    expect(legalActions(s).every((a) => a.type === 'placeFigure')).toBe(true)
  })

  it('4.3, core loop v2 the tile deck holds every countryside tile on top of the core tiles', () => {
    const s = createGame(config, 1)
    const kind = (id: string) => defaultContent.tiles.find((t) => t.id === id)!.kind
    expect(s.tileDeck.map(kind)).toEqual([
      ...Array(3).fill('countryside'),
      ...Array(5).fill('core'),
    ])
  })

  it('4.5-4.11 sets health, dice, Skills, round, and draws the first hand', () => {
    const s = started(1)
    const p = s.players[0]!
    expect(p.health).toBe(15)
    expect(p.dice).toBe(1)
    expect(p.skills).toEqual(['strike', 'shot', 'mend', 'guard'])
    expect(s.base.health).toBe(20)
    expect(s.round).toBe(1)
    expect(s.phase).toBe('prepare')
    expect(p.hand).toHaveLength(5)
    expect(p.deck).toHaveLength(5)
    expect(p.orientation).toBe('top')
  })

  it('4.1, 4.8 refuses an unknown deck preset and content with no Base tile', () => {
    const badPreset = { ...config, deck: { ...config.deck, preset: 'no-such-preset' } }
    expect(() => createGame(badPreset, 1)).toThrow('Unknown deck preset "no-such-preset"')
    const noBase = {
      ...defaultContent,
      tiles: defaultContent.tiles.filter((t) => t.kind !== 'base'),
    }
    expect(() => createGame(config, 1, noBase)).toThrow('Content has no base tile')
  })

  it('core loop v2 the run starts with no enemies on the map', () => {
    const s = started(1)
    expect(s.map.tiles).toHaveLength(1)
    expect(s.enemies).toEqual([])
  })
})

describe('Prepare (section 6)', () => {
  it('6.2-6.4 playing the hand draws the next 5 cards', () => {
    let s = started(3)
    for (let i = 0; i < 5; i++) {
      s = applyAction(s, { type: 'discardCard', card: s.players[0]!.hand[0]!.id }).state
    }
    expect(s.phase).toBe('prepare')
    expect(s.players[0]!.hand).toHaveLength(5)
    expect(s.players[0]!.deck).toHaveLength(0)
  })

  it('6.1, 6.5 a deck of 5 draws a hand under 6.1; a deck of fewer than 5 draws all of it under 6.5', () => {
    /** The cardsDrawn events of emptying the hand of `s`, one discard at a time. */
    const drawsAfterHand = (s: GameState) => {
      const drawn: unknown[] = []
      for (let i = 0; i < 5; i++) {
        const r = applyAction(s, { type: 'discardCard', card: s.players[0]!.hand[0]!.id })
        s = r.state
        drawn.push(...r.events.filter((e) => e.type === 'cardsDrawn'))
      }
      return drawn
    }
    const s = started(3)
    const deck = s.players[0]!.deck
    expect(deck).toHaveLength(5)
    expect(drawsAfterHand(s)).toEqual([
      { type: 'cardsDrawn', rule: '6.1', player: 'p1', cards: deck.map((c) => c.id) },
    ])
    const short = { ...s, players: [{ ...s.players[0]!, deck: deck.slice(0, 2) }] }
    expect(drawsAfterHand(short)).toEqual([
      { type: 'cardsDrawn', rule: '6.5', player: 'p1', cards: deck.slice(0, 2).map((c) => c.id) },
    ])
  })

  it('6.6, 7.1-7.2 an empty deck and hand end Prepare; Combat shuffles and turns the deck', () => {
    const s = until(withGrunt(3), (x) => x.phase === 'combat')
    expect(s.players[0]!.orientation).toBe('bottom')
    expect(s.log.some((e) => e.type === 'deckShuffled' && e.rule === '7.1')).toBe(true)
  })

  it('6.2 [006] a card may be discarded unplayed', () => {
    const s = started(3)
    const card = s.players[0]!.hand[0]!.id
    const { events } = applyAction(s, { type: 'discardCard', card })
    expect(events[0]).toMatchObject({ type: 'cardDiscarded', unplayed: true })
  })

  it('6.2 discarding is not offered when plays are mandatory', () => {
    const strict: GameConfig = { ...config, rulings: { ...config.rulings, mandatoryPlays: true } }
    expect(legalActions(started(3, strict)).every((a) => a.type === 'playCard')).toBe(true)
  })

  it('6.7 Rest heals, never above maximum health', () => {
    const s = started(3)
    const hurt = { ...s, players: [{ ...s.players[0]!, health: 14 }] }
    const rest = { id: 'c99', def: 'starter-rest' }
    const withRest = { ...hurt, players: [{ ...hurt.players[0]!, hand: [rest] }] }
    const { state } = applyAction(withRest, { type: 'playCard', card: 'c99' })
    expect(state.players[0]!.health).toBe(15)
  })
})

describe('Combat exchange (7.8)', () => {
  const inCombat = () => until(withGrunt(3), (x) => x.exchange?.step === 'roll')

  /**
   * The exchange with the figure off the Base tile on (3,0) and `enemy` next to it on (4,0): the
   * base is 3 away, so the enemy targets the player (row 56). On the Base tile it would not.
   */
  const exposed = (s: GameState, enemy: GameState['enemies'][number] = nearGrunt()): GameState => ({
    ...s,
    players: [{ ...s.players[0]!, hex: { q: 3, r: 0 } }],
    enemies: [{ ...enemy, hex: { q: 4, r: 0 } }],
  })
  const elite = {
    id: 'e9',
    kind: 'elite',
    health: 14,
    hex: { q: 4, r: 0 },
  }

  it('7.8 steps 1-2 draw a hand and roll all action dice', () => {
    const s = inCombat()
    expect(s.players[0]!.hand.length).toBeGreaterThan(0)
    expect(s.exchange!.dice).toHaveLength(1)
    expect(s.exchange!.rollsUsed).toBe(1)
  })

  it('7.8 step 4 the maximum is 3 rolls', () => {
    let s = inCombat()
    s = applyAction(s, { type: 'roll' }).state
    s = applyAction(s, { type: 'roll' }).state
    expect(s.exchange!.step).toBe('cards')
    expect(legalActions(s).some((a) => a.type === 'roll')).toBe(false)
  })

  it('7.8 step 3 a kept die keeps its face when the others are rolled', () => {
    let s = inCombat()
    const face = s.exchange!.dice[0]!.face
    s = applyAction(s, { type: 'toggleKeep', die: 0 }).state
    s = applyAction(s, { type: 'roll' }).state
    expect(s.exchange!.dice[0]!.face).toBe(face)
  })

  it('7.8 step 3 keeping a die reports it kept, and keeping it again reports it rolled again', () => {
    const s = inCombat()
    const id = s.players[0]!.id
    const kept = applyAction(s, { type: 'toggleKeep', die: 0 })
    expect(kept.state.exchange!.dice[0]!.kept).toBe(true)
    expect(kept.events).toEqual([{ type: 'dieKept', rule: '7.8', player: id, die: 0, kept: true }])
    const again = applyAction(kept.state, { type: 'toggleKeep', die: 0 })
    expect(again.state.exchange!.dice[0]!.kept).toBe(false)
    expect(again.events).toEqual([
      { type: 'dieKept', rule: '7.8', player: id, die: 0, kept: false },
    ])
    expect(s.exchange!.dice[0]!.kept).toBe(false)
  })

  it('9.5 a grunt next to the player deals 2 damage, guard first (7.8 step 9)', () => {
    let s = exposed(inCombat())
    s = { ...s, players: [{ ...s.players[0]!, guard: 1 }] }
    s = applyAction(s, { type: 'stopRolling' }).state
    while (s.exchange?.step === 'cards')
      s = applyAction(s, { type: 'discardCard', card: s.players[0]!.hand[0]!.id }).state
    const before = s.players[0]!.health
    const { state, events } = applyAction(s, { type: 'confirmAssignment' })
    const hit = events.find((e) => e.type === 'playerDamaged')
    expect(hit).toMatchObject({ toGuard: 1, toHealth: 1 })
    expect(state.players[0]!.health).toBe(before - 1)
    expect(state.players[0]!.guard).toBe(0)
  })

  it('7.8 step 7 Strike with a Sword deals 2 damage and defeats a grunt', () => {
    let s = inCombat()
    s = {
      ...s,
      exchange: { ...s.exchange!, step: 'assign', dice: [{ face: 'Sword', kept: false }] },
      players: [{ ...s.players[0]!, hand: [], inPlay: s.players[0]!.hand }],
    }
    s = applyAction(s, {
      type: 'assignDie',
      die: 0,
      skill: 'strike',
      use: 0,
      slot: 0,
      asFace: 'Sword',
    }).state
    const { state, events } = applyAction(s, { type: 'confirmAssignment' })
    expect(events.map((e) => e.type)).toContain('enemyDefeated')
    expect(state.enemies).toHaveLength(0)
  })

  it('7.8 step 6 taking a die back removes only that die from its Skill and reports it', () => {
    let s = inCombat()
    const id = s.players[0]!.id
    s = {
      ...s,
      exchange: {
        ...s.exchange!,
        step: 'assign',
        dice: [
          { face: 'Shield', kept: false },
          { face: 'Shield', kept: false },
          { face: 'Sword', kept: false },
        ],
      },
    }
    s = applyAction(s, {
      type: 'assignDie',
      die: 0,
      skill: 'guard',
      use: 0,
      slot: 0,
      asFace: 'Shield',
    }).state
    s = applyAction(s, {
      type: 'assignDie',
      die: 2,
      skill: 'strike',
      use: 0,
      slot: 0,
      asFace: 'Sword',
    }).state
    const { state, events } = applyAction(s, { type: 'unassignDie', die: 2 })
    expect(state.exchange!.assignments).toEqual([
      { die: 0, skill: 'guard', use: 0, slot: 0, asFace: 'Shield' },
    ])
    expect(events).toEqual([{ type: 'dieUnassigned', rule: '7.8', player: id, die: 2 }])
    expect(legalActions(state)).toContainEqual({
      type: 'assignDie',
      die: 2,
      skill: 'strike',
      use: 0,
      slot: 0,
      asFace: 'Sword',
    })
    expect(s.exchange!.assignments.map((a) => a.die)).toEqual([0, 2])
  })

  it('7.8 step 6 a Star placed on a Skill is stored and reported as the face it counts as', () => {
    let s = inCombat()
    const id = s.players[0]!.id
    s = {
      ...s,
      exchange: { ...s.exchange!, step: 'assign', dice: [{ face: 'Star', kept: false }] },
    }
    const offer = {
      type: 'assignDie',
      die: 0,
      skill: 'strike',
      use: 0,
      slot: 0,
      asFace: 'Sword',
    } as const
    expect(legalActions(s)).toContainEqual(offer)
    const { state, events } = applyAction(s, offer)
    expect(state.exchange!.assignments).toEqual([
      { die: 0, skill: 'strike', use: 0, slot: 0, asFace: 'Sword' },
    ])
    expect(events).toEqual([
      { type: 'dieAssigned', rule: '7.8', player: id, die: 0, skill: 'strike', asFace: 'Sword' },
    ])
    expect(state.exchange!.dice[0]!.face).toBe('Star')
    expect(s.exchange!.assignments).toEqual([])
  })

  it('7.8 step 5 a +damage card adds to the first damage Skill that fires', () => {
    let s = inCombat()
    s = {
      ...s,
      enemies: [{ id: 'e9', kind: 'elite', health: 14, hex: { q: 1, r: 0 } }],
      exchange: {
        ...s.exchange!,
        step: 'assign',
        bonusDamage: 3,
        dice: [{ face: 'Star', kept: false }],
      },
      players: [{ ...s.players[0]!, hand: [], inPlay: s.players[0]!.hand }],
    }
    s = applyAction(s, {
      type: 'assignDie',
      die: 0,
      skill: 'strike',
      use: 0,
      slot: 0,
      asFace: 'Sword',
    }).state
    const { events } = applyAction(s, { type: 'confirmAssignment' })
    expect(events.find((e) => e.type === 'enemyDamaged')).toMatchObject({ amount: 5, health: 9 })
  })

  it('7.8 step 7 a single-target Skill asks for a target when 2 enemies are in range', () => {
    let s = inCombat()
    s = {
      ...s,
      enemies: [
        { id: 'e1', kind: 'grunt', health: 2, hex: { q: 1, r: 0 } },
        { id: 'e2', kind: 'grunt', health: 2, hex: { q: 0, r: 1 } },
      ],
      exchange: { ...s.exchange!, step: 'assign', dice: [{ face: 'Sword', kept: false }] },
      players: [{ ...s.players[0]!, hand: [], inPlay: s.players[0]!.hand }],
    }
    s = applyAction(s, {
      type: 'assignDie',
      die: 0,
      skill: 'strike',
      use: 0,
      slot: 0,
      asFace: 'Sword',
    }).state
    s = applyAction(s, { type: 'confirmAssignment' }).state
    expect(legalActions(s)).toEqual([
      { type: 'chooseTarget', enemy: 'e1' },
      { type: 'chooseTarget', enemy: 'e2' },
    ])
    const { state } = applyAction(s, { type: 'chooseTarget', enemy: 'e2' })
    expect(state.enemies.map((e) => e.id)).toEqual(['e1'])
  })

  it('Spec v2 9.5, 9.6 an elite in an exchange rolls its 2 enemy dice (Table 4)', () => {
    let s = exposed(inCombat(), elite)
    s = applyAction(s, { type: 'stopRolling' }).state
    while (s.exchange?.step === 'cards')
      s = applyAction(s, { type: 'discardCard', card: s.players[0]!.hand[0]!.id }).state
    const { events } = applyAction(s, { type: 'confirmAssignment' })
    const attack = events.find((e) => e.type === 'enemyAttacked')
    if (attack?.type !== 'enemyAttacked') throw new Error('expected an attack')
    const max = 2 * Math.max(s.config.combat.engage.hitDamage, s.config.combat.engage.specialDamage)
    expect(attack.damage).toBeLessThanOrEqual(max)
  })

  it('core loop v2 with no enemy near, the exchange is still played (no 7.9 skip)', () => {
    const s = { ...noSpawns(started(3)), enemies: [] }
    const after = until(s, (x) => x.round === 2)
    expect(after.log.some((e) => e.type === 'diceRolled')).toBe(true)
  })

  /** Walks with the first legal action, discarding every card (no heals), until `stop`. */
  const firstUntil = (s: GameState, stop: (x: GameState) => boolean) =>
    walk(
      s,
      (x) => legalActions(x).find((a) => a.type === 'discardCard') ?? legalActions(x)[0],
      stop,
    ).states.at(-1)!

  /** An exposed player with 1 health and 3 materials, walked until the elite knocks them out. */
  const knockedOut = () => {
    const s = exposed(inCombat(), elite)
    const hurt = { ...s, players: [{ ...s.players[0]!, health: 1, materials: 3 }] }
    const ko = (x: GameState) => x.log.some((e) => e.type === 'playerKnockedOut')
    return firstUntil(hurt, (x) => ko(x) || x.phase === 'ended')
  }

  it('14.2, core loop v2 row 55 a player at 0 health is knocked out and the run goes on', () => {
    const s = knockedOut()
    expect(s.phase).not.toBe('ended')
    expect(s.endedBecause).toBeNull()
    expect(s.log).toContainEqual(
      expect.objectContaining({ type: 'playerKnockedOut', rule: '14.2', materialsLost: 3 }),
    )
    expect(s.players[0]!.materials).toBe(0)
  })

  it('core loop v2 row 55 a knocked-out player returns at the next round start with half health', () => {
    const s = firstUntil(knockedOut(), (x) => x.unplaced.length > 0 || x.phase === 'ended')
    expect(s.phase).toBe('prepare')
    expect(s.unplaced).toEqual(['p1'])
    expect(s.players[0]).toMatchObject({ knockedOut: false, health: 8 })
    expect(s.log).toContainEqual(
      expect.objectContaining({ type: 'playerReturned', player: 'p1', health: 8 }),
    )
    const actions = legalActions(s)
    expect(actions.length).toBeGreaterThan(0)
    expect(actions.every((a) => a.type === 'placeFigure')).toBe(true)
    const placed = applyAction(s, actions[0]!).state
    expect(placed.unplaced).toEqual([])
    expect(placed.players[0]!.hand).toHaveLength(5)
  })
})

describe('the round loop (sections 5, 10)', () => {
  it('5.1, 10.6-10.9 after Combat, the discard pile turns top-up and round 2 starts', () => {
    const s = until(withGrunt(3), (x) => x.round === 2 || x.phase === 'ended')
    expect(s.round).toBe(2)
    expect(s.phase).toBe('prepare')
    expect(s.players[0]!.orientation).toBe('top')
    expect(s.log.some((e) => e.type === 'roundAdvanced' && e.rule === '10.9')).toBe(true)
  })
})

describe('applyAction contract', () => {
  it('rejects an action that is not legal now', () => {
    expect(() => applyAction(createGame(config, 1), { type: 'roll' })).toThrow(/Illegal action/)
  })

  it('names the error IllegalActionError and says the phase and exchange step it was refused in', () => {
    const thrown = (state: GameState, action: Action): Error => {
      try {
        applyAction(state, action)
      } catch (error) {
        return error as Error
      }
      throw new Error('applyAction accepted an illegal action')
    }
    const setup = thrown(createGame(config, 1), { type: 'roll' })
    expect(setup.name).toBe('IllegalActionError')
    expect(setup.message).toBe('Illegal action {"type":"roll"}: not legal in setup')
    const rolling = until(withGrunt(5), (x) => x.exchange?.step === 'roll')
    const exchange = thrown(rolling, { type: 'endCards' })
    expect(exchange.name).toBe('IllegalActionError')
    expect(exchange.message).toBe('Illegal action {"type":"endCards"}: not legal in combat/roll')
  })

  it('does not change its input state', () => {
    const s = createGame(config, 1)
    const before = serialize(s)
    applyAction(s, legalActions(s)[0]!)
    expect(serialize(s)).toBe(before)
  })

  it('serialize then deserialize gives the same state', () => {
    const s = until(withGrunt(5), (x) => x.exchange?.step === 'roll')
    expect(serialize(deserialize(serialize(s)))).toBe(serialize(s))
  })

  it('deserialize rejects text that is not a game state', () => {
    expect(() => deserialize('{"version":3}')).toThrow(/version 4/)
    expect(() => deserialize('{"version":2,"players":[]}')).toThrow(/version 4/)
    expect(() => deserialize('{"version":4}')).toThrow(/version 4/)
    expect(() => deserialize('{"version":4,"players":{}}')).toThrow(/version 4/)
    expect(() => deserialize('null')).toThrow(/version 4/)
    expect(() => deserialize('[]')).toThrow(/version 4/)
    expect(() => deserialize('"version 4"')).toThrow(/version 4/)
    expect(() => deserialize('not json')).toThrow(SyntaxError)
  })

  it('serialize gives the same text whatever order the keys were written in', () => {
    /** Rebuilds every object with its keys in reverse order; arrays keep their order. */
    const reversed = (value: unknown): unknown => {
      if (Array.isArray(value)) return value.map(reversed)
      if (value && typeof value === 'object') {
        return Object.fromEntries(
          Object.entries(value)
            .reverse()
            .map(([k, v]) => [k, reversed(v)]),
        )
      }
      return value
    }
    const s = until(withGrunt(5), (x) => x.exchange?.step === 'roll')
    const shuffled = reversed(s) as GameState
    expect(JSON.stringify(shuffled)).not.toBe(JSON.stringify(s))
    expect(serialize(shuffled)).toBe(serialize(s))
  })

  it('serialize sorts object keys but keeps array order', () => {
    const s = createGame(config, 1)
    const text = serialize(s)
    const keys = Object.keys(JSON.parse(text) as object)
    expect(keys).toEqual([...keys].sort())
    const listed = serialize({ ...s, milestones: ['survive-round-5', 'defeat-elite'] })
    expect(listed).toContain('"milestones":["survive-round-5","defeat-elite"]')
  })
})

describe('sameAction (one atomic choice per action)', () => {
  it('matches the same choice whatever order its keys were written in', () => {
    const listed: Action = { type: 'moveTo', q: 1, r: -1 }
    expect(sameAction(listed, { r: -1, q: 1, type: 'moveTo' } as Action)).toBe(true)
    const assign: Action = {
      type: 'assignDie',
      die: 0,
      skill: 's',
      use: 0,
      slot: 1,
      asFace: 'Sword',
    }
    const sorted = JSON.parse(
      JSON.stringify(Object.fromEntries(Object.entries(assign).sort())),
    ) as Action
    expect(sameAction(assign, sorted)).toBe(true)
  })

  it('tells apart choices that differ in type or in any value', () => {
    expect(sameAction({ type: 'moveTo', q: 1, r: -1 }, { type: 'moveTo', q: -1, r: 1 })).toBe(false)
    expect(sameAction({ type: 'playCard', card: 'c1' }, { type: 'discardCard', card: 'c1' })).toBe(
      false,
    )
    expect(sameAction({ type: 'roll' }, { type: 'roll' })).toBe(true)
  })

  it('tells a Skill use with no target from one aimed at an enemy', () => {
    expect(
      sameAction(
        { type: 'resolveSkill', skill: 's', use: 0 },
        { type: 'resolveSkill', skill: 's', use: 0, enemy: 'e1' },
      ),
    ).toBe(false)
  })

  it('finds every legal action again after a serialize round trip sorts its keys', () => {
    const s = createGame(config, 1)
    const legal = legalActions(s)
    const text = serialize({ ...s, legal } as unknown as GameState)
    const readBack = (JSON.parse(text) as { legal: Action[] }).legal
    expect(readBack.map((a) => JSON.stringify(a))).not.toEqual(legal.map((a) => JSON.stringify(a)))
    readBack.forEach((a, i) => expect(sameAction(a, legal[i]!)).toBe(true))
  })
})

describe('Combat card effects (7.8 step 5)', () => {
  /** An exchange at the card step with the given dice and a hand of the given card defs. */
  function atCards(
    defs: string[],
    faces: Array<'Sword' | 'Blank' | 'Star' | 'Shield'>,
    kept = false,
  ): GameState {
    const s = until(withGrunt(3), (x) => x.exchange?.step === 'roll')
    const p = s.players[0]!
    const hand = defs.map((def, i) => ({ id: `x${i}`, def }))
    return {
      ...s,
      enemies: [{ id: 'e9', kind: 'elite', health: 14, hex: { q: 1, r: 0 } }],
      players: [{ ...p, hand, discard: [...p.discard, ...p.hand] }],
      exchange: {
        ...s.exchange!,
        step: 'cards' as const,
        dice: faces.map((face) => ({ face, kept })),
      },
    }
  }

  it('7.8 step 5 Reroll 2 dice rerolls 2 different dice, never the same die twice', () => {
    let s = atCards(['sprint'], ['Blank', 'Blank', 'Blank'])
    s = applyAction(s, { type: 'playCard', card: 'x0' }).state
    expect(s.exchange!.step).toBe('reroll')
    s = applyAction(s, { type: 'rerollDie', die: 0 }).state
    expect(legalActions(s)).not.toContainEqual({ type: 'rerollDie', die: 0 })
    s = applyAction(s, { type: 'rerollDie', die: 1 }).state
    expect(s.exchange!.step).toBe('assign')
  })

  it('7.8 step 5 Reroll 1 die can be stopped early with endReroll', () => {
    let s = atCards(['starter-move', 'starter-gather'], ['Blank'])
    s = applyAction(s, { type: 'playCard', card: 'x0' }).state
    s = applyAction(s, { type: 'endReroll' }).state
    expect(s.exchange!.step).toBe('cards')
  })

  it('7.8 step 5 Reroll all dice rerolls every die, kept dice included', () => {
    let s = atCards(['starter-rest'], ['Sword', 'Sword', 'Sword', 'Sword', 'Sword', 'Sword'], true)
    const { state, events } = applyAction(s, { type: 'playCard', card: 'x0' })
    s = state
    expect(events.filter((e) => e.type === 'dieRerolled')).toHaveLength(6)
    expect(s.exchange!.dice.every((d) => !d.kept)).toBe(true)
  })

  it('7.8 step 5 +1 die adds a rolled die for this exchange only', () => {
    let s = atCards(['scout'], ['Sword'])
    s = applyAction(s, { type: 'playCard', card: 'x0' }).state
    expect(s.exchange!.dice).toHaveLength(2)
    expect(s.exchange!.dice[1]!.kept).toBe(false)
    expect(s.players[0]!.dice).toBe(1)
  })

  it('7.8 step 5 the +1 die is rolled from the run rng, which moves on', () => {
    const s = atCards(['scout'], ['Sword'])
    const { state, events } = applyAction(s, { type: 'playCard', card: 'x0' })
    const added = state.exchange!.dice.slice(1).map((d) => d.face)
    expect(events).toContainEqual({ type: 'extraDice', rule: '7.8', player: 'p1', faces: added })
    expect(state.rng).not.toEqual(s.rng)
  })

  it('7.8 step 5 a heal card heals the player up to max health', () => {
    const s = atCards(['bandage'], ['Blank'])
    const p = s.players[0]!
    const hurt = { ...s, players: [{ ...p, health: p.maxHealth - 1 }] }
    const { state, events } = applyAction(hurt, { type: 'playCard', card: 'x0' })
    expect(state.players[0]!.health).toBe(p.maxHealth)
    expect(events).toContainEqual({
      type: 'healed',
      rule: '7.8',
      player: 'p1',
      amount: 1,
      health: p.maxHealth,
    })
  })

  it('7.8 steps 5, 9-10 a guard card absorbs damage, and guard is removed after the exchange', () => {
    let s = atCards(['starter-build'], ['Blank'])
    s = applyAction(s, { type: 'playCard', card: 'x0' }).state
    expect(s.players[0]!.guard).toBe(2)
    const { state, events } = applyAction(s, { type: 'confirmAssignment' })
    const hit = events.find((e) => e.type === 'playerDamaged')
    if (hit)
      expect(hit).toMatchObject({ toGuard: Math.min(2, (hit as { toGuard: number }).toGuard) })
    expect(state.players[0]!.guard).toBe(0)
  })

  it('7.8 steps 5, 9 guard from two cards in one exchange adds up', () => {
    let s = atCards(['starter-build', 'mason'], ['Blank'])
    s = applyAction(s, { type: 'playCard', card: 'x0' }).state
    const { state, events } = applyAction(s, { type: 'playCard', card: 'x1' })
    expect(state.players[0]!.guard).toBe(5)
    expect(events).toContainEqual(
      expect.objectContaining({ type: 'guardGained', amount: 3, guard: 5 }),
    )
  })

  it('7.8 step 5 +damage with no damage Skill fired has no effect', () => {
    let s = atCards(['starter-gather'], ['Blank'])
    s = applyAction(s, { type: 'playCard', card: 'x0' }).state
    const { events } = applyAction(s, { type: 'confirmAssignment' })
    expect(events.some((e) => e.type === 'enemyDamaged')).toBe(false)
  })
})

describe('deck flow across a round (5.3, 7.9, 10.7)', () => {
  /** The log of round 1 only: everything before the first `roundAdvanced` event. */
  function roundOneLog() {
    const s = until(withGrunt(11), (x) => x.round === 2 || x.phase === 'ended')
    const end = s.log.findIndex((e) => e.type === 'roundAdvanced')
    return s.log.slice(0, end)
  }
  const drawnBy = (log: ReturnType<typeof roundOneLog>, rules: string[]) =>
    log
      .filter((e) => e.type === 'cardsDrawn' && rules.includes(e.rule))
      .flatMap((e) => (e as { cards: readonly string[] }).cards)
      .sort()

  it('5.2, 5.3 each round passes through the deck twice: every card is drawn in Prepare and in Combat', () => {
    const log = roundOneLog()
    const all = Array.from({ length: 10 }, (_, i) => `c${i + 1}`).sort()
    expect(drawnBy(log, ['6.1', '6.5'])).toEqual(all)
    expect(drawnBy(log, ['7.8'])).toEqual(all)
  })

  it('core loop v2 an exchange with no enemy near rolls dice and changes no health', () => {
    const s = { ...noSpawns(started(3)), enemies: [] }
    const after = until(s, (x) => x.round === 2)
    expect(after.log.some((e) => e.type === 'diceRolled')).toBe(true)
    expect(after.players[0]!.health).toBe(15)
  })

  it('10.6-10.7 after Combat the discard pile is turned, not shuffled, for the next Prepare', () => {
    const s = until(withGrunt(11), (x) => x.round === 2)
    const lastCombat = s.log.findLastIndex((e) => e.type === 'exchangeEnded')
    const between = s.log.slice(lastCombat)
    expect(between.some((e) => e.type === 'deckShuffled')).toBe(false)
    expect(between).toContainEqual(expect.objectContaining({ type: 'deckTurned', rule: '10.6' }))
  })
})
