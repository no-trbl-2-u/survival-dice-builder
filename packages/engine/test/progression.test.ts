import { defaultContent, milestoneIds, type GameConfig } from '@survival/content'
import { describe, expect, it } from 'vitest'
import { applyTopEffect } from '../src/combat/cardEffects.ts'
import { damageEnemy } from '../src/combat/resolve.ts'
import { baseHexes } from '../src/map/base.ts'
import {
  applyAction,
  createGame,
  legalActions,
  legalUpgrades,
  onBase,
  upgradesInReach,
  type GameState,
} from '../src/index.ts'
import { advance } from '../src/phases/advance.ts'
import { draftDue, startDraft } from '../src/progression/draft.ts'
import { checkMilestones } from '../src/progression/milestones.ts'
import { returnableStarters } from '../src/progression/shop.ts'
import { noSpawns } from './helpers/fixtures.ts'

const config = defaultContent.config

/** Round 1 Prepare on the base, no enemies, an empty hand; `patch` sets the rest. */
function home(patch: Partial<GameState> = {}, cfg: GameConfig = config): GameState {
  const s = createGame(cfg, 1)
  const placed = noSpawns(applyAction(s, legalActions(s)[0]!).state)
  const p = placed.players[0]!
  return {
    ...placed,
    enemies: [],
    players: [{ ...p, hand: [], deck: [], discard: [...p.hand, ...p.deck] }],
    ...patch,
  }
}

const withPlayer = (s: GameState, patch: Partial<GameState['players'][number]>): GameState => ({
  ...s,
  players: [{ ...s.players[0]!, ...patch }],
})

const grunt = { id: 'e1', kind: 'grunt', health: 2, hex: { q: 1, r: 0 } }
const types = (s: GameState) => new Set(legalActions(s).map((a) => a.type))

describe('experience and levels (8.1-8.5)', () => {
  it('8.1-8.2 a defeat gives experience to the track and currency to the player who defeated it', () => {
    const [s, events] = damageEnemy(home({ enemies: [grunt] }), 'e1', 2, 'p1')
    expect(s.experience).toBe(1)
    expect(s.players[0]!.currency).toBe(1)
    expect(events.map((e) => e.type)).toEqual([
      'enemyDamaged',
      'enemyDefeated',
      'experienceGained',
      'currencyGained',
    ])
  })

  it('9.1 0 damage, or damage to a missing enemy, leaves the state as it is with no event', () => {
    const s = home({ enemies: [grunt] })
    const [zero, zeroEvents] = damageEnemy(s, 'e1', 0, 'p1')
    expect(zero).toBe(s)
    expect(zeroEvents).toEqual([])
    const [missing, missingEvents] = damageEnemy(s, 'e9', 2, 'p1')
    expect(missing).toBe(s)
    expect(missingEvents).toEqual([])
    const [hit, hitEvents] = damageEnemy(s, 'e1', 1, 'p1')
    expect(hit.enemies[0]!.health).toBe(1)
    expect(hitEvents).toEqual([
      { type: 'enemyDamaged', rule: '7.8', enemy: 'e1', amount: 1, health: 1 },
    ])
  })

  it('8.2 rows 40, 53 a Tower defeat gives experience, and the currency goes to its builder', () => {
    const tower = { id: 'd1', kind: 'tower', hex: { q: 2, r: 0 }, health: 3, builder: 'p1' }
    const [s, events] = damageEnemy(home({ enemies: [grunt], defenses: [tower] }), 'e1', 2, 'd1')
    expect(s.experience).toBe(1)
    expect(s.players[0]!.currency).toBe(1)
    expect(events).toContainEqual(
      expect.objectContaining({ type: 'currencyGained', rule: '8.2, 12.3', player: 'p1' }),
    )
  })

  it('8.3-8.5 at 5 experience the level goes to 2 and every player gets 1 action die', () => {
    const [s, events] = damageEnemy(home({ enemies: [grunt], experience: 4 }), 'e1', 2, 'p1')
    expect(s.level).toBe(2)
    expect(s.players[0]!.dice).toBe(2)
    expect(events).toContainEqual(expect.objectContaining({ type: 'levelReached', level: 2 }))
  })

  it('8.3-8.4 a defeat that crosses 2 levels gives every player 1 action die for each level', () => {
    // An elite bonus of 3 makes an elite worth 7: from 2 experience to 9 passes level 2 (3)
    // and level 3 (9) in one defeat.
    const bonus = { ...config, experience: { ...config.experience, eliteBonus: 3 } }
    const elite = { ...grunt, kind: 'elite', health: 1 }
    const [s, events] = damageEnemy(home({ enemies: [elite], experience: 2 }, bonus), 'e1', 1, 'p1')
    expect(s.experience).toBe(9)
    expect(s.level).toBe(3)
    expect(s.players[0]!.dice).toBe(3)
    const levels = events.filter((e) => e.type === 'levelReached')
    expect(levels).toEqual([
      expect.objectContaining({ level: 2 }),
      expect.objectContaining({ level: 3 }),
    ])
  })

  it('18.1 a maximum level stops the level and the dice', () => {
    const capped = { ...config, options: { ...config.options, maxLevel: 1 } }
    const [s] = damageEnemy(home({ enemies: [grunt], experience: 4 }, capped), 'e1', 2, 'p1')
    expect(s.experience).toBe(5)
    expect(s.level).toBe(1)
    expect(s.players[0]!.dice).toBe(1)
  })

  it('8.3 the level never goes down when the experience track is below it', () => {
    // Level 3 with 0 experience: the defeat's 1 experience points at level 1, below the level.
    const [s, events] = damageEnemy(home({ enemies: [grunt], level: 3 }), 'e1', 2, 'p1')
    expect(s.experience).toBe(1)
    expect(s.level).toBe(3)
    expect(s.players[0]!.dice).toBe(1)
    expect(events.map((e) => e.type)).not.toContain('levelReached')
  })

  it('Table 5 an elite gives 4 experience and 4 currency', () => {
    const elite = { ...grunt, kind: 'elite', health: 1 }
    const [s] = damageEnemy(home({ enemies: [elite] }), 'e1', 1, 'p1')
    expect([s.experience, s.players[0]!.currency, s.progress.elitesDefeated]).toEqual([4, 4, 1])
  })

  it('Table 5 a grunt defeat does not count as an elite defeated', () => {
    const [s] = damageEnemy(home({ enemies: [grunt] }), 'e1', 2, 'p1')
    expect(s.enemies).toEqual([])
    expect(s.progress.elitesDefeated).toBe(0)
  })
})

describe('supplies (4.12)', () => {
  it('4.12, row 18 each level has its own shuffled supply: 2 copies of each card, 1 of each Skill', () => {
    const s = createGame(config, 1)
    const sizes = (r: Readonly<Record<string, readonly string[]>>) =>
      ['1', '2', '3'].map((l) => r[l]!.length)
    expect(sizes(s.supplies.cards)).toEqual([12, 8, 8])
    expect(sizes(s.supplies.skills)).toEqual([7, 4, 3])
    expect(s.shopOffers).toEqual([])
  })
})

describe('base upgrades (11.1-11.4)', () => {
  const building = (materials: number, costReduction = 0, buildsLeft = 1) =>
    withPlayer(home({ active: { kind: 'build', buildsLeft, costReduction, level: 1 } }), {
      materials,
    })

  it('11.2, 11.4 a Build on the base offers tier I of each track that the player can pay', () => {
    expect(legalActions(building(3))).toEqual([
      { type: 'stopBuilding' },
      { type: 'buyUpgrade', upgrade: 'training-1' },
    ])
    expect(legalActions(building(4)).filter((a) => a.type === 'buyUpgrade')).toHaveLength(2)
  })

  it('11.3, 11.5 Shop I costs 4, adds 5 base health, and opens the Shop with 3 Level 1 offers', () => {
    const { state, events } = applyAction(building(4), { type: 'buyUpgrade', upgrade: 'shop-1' })
    expect(state.players[0]!.materials).toBe(0)
    expect(state.base).toEqual({ health: 25, maxHealth: 25 })
    expect(state.shopOffers).toHaveLength(3)
    expect(events.filter((e) => e.type === 'offerAdded').every((e) => e.level === '1')).toBe(true)
  })

  it('11.2, 11.3 the upgradeBought event gives the base health after the upgrade', () => {
    const hurt = { ...building(4), base: { health: 12, maxHealth: 20 } }
    const { state, events } = applyAction(hurt, { type: 'buyUpgrade', upgrade: 'shop-1' })
    expect(state.base).toEqual({ health: 17, maxHealth: 25 })
    expect(events.find((e) => e.type === 'upgradeBought')).toEqual({
      type: 'upgradeBought',
      rule: '11.2',
      player: hurt.players[0]!.id,
      upgrade: 'shop-1',
      cost: 4,
      baseHealth: 17,
    })
  })

  it('11.4 tier II is offered only after tier I (buildLevels "any")', () => {
    const any = { ...config, rulings: { ...config.rulings, buildLevels: 'any' as const } }
    const s = { ...building(10), upgrades: ['shop-1'], config: any }
    const offered = legalActions(s).flatMap((a) => (a.type === 'buyUpgrade' ? [a.upgrade] : []))
    expect(offered).toEqual(['shop-2', 'training-1'])
  })

  it('Spec v2 11.4 a Build I card buys tier I upgrades only; a Build II card buys tier II', () => {
    const s = { ...building(10), upgrades: ['shop-1'] }
    const offered = (x: GameState) =>
      legalActions(x).flatMap((a) => (a.type === 'buyUpgrade' ? [a.upgrade] : []))
    expect(offered(s)).toEqual(['training-1'])
    const level2 = {
      ...s,
      active: { kind: 'build' as const, buildsLeft: 1, costReduction: 0, level: 2 },
    }
    expect(offered(level2)).toEqual(['shop-2', 'training-1'])
  })

  it('Spec v2 11.4 playing a Build II top half opens a Build that reaches tier II', () => {
    const s = { ...withPlayer(home(), { materials: 10 }), upgrades: ['shop-1'] }
    const top = { kind: 'build' as const, times: 1, costReduction: 0, level: 2 }
    const [built] = applyTopEffect(s, top)
    expect(built.active).toEqual({ kind: 'build', buildsLeft: 1, costReduction: 0, level: 2 })
    const offered = legalActions(built).flatMap((a) => (a.type === 'buyUpgrade' ? [a.upgrade] : []))
    expect(offered).toEqual(['shop-2', 'training-1'])
  })

  it('Spec v2 11.4 upgradesInReach names the next tiers a Build may buy, whatever they cost', () => {
    const ids = (x: GameState, level: number) => upgradesInReach(x, level).map((u) => u.id)
    expect(ids(building(0), 1)).toEqual(['shop-1', 'training-1'])
    const firsts = { ...building(50), upgrades: ['shop-1', 'training-1'] }
    expect(ids(firsts, 1)).toEqual([])
    expect(legalActions(firsts).map((a) => a.type)).toEqual(['stopBuilding'])
    expect(ids(firsts, 2)).toEqual(['shop-2', 'training-2'])
  })

  it('Table 8 row 42 Mason lowers an upgrade cost by 1', () => {
    expect(types(building(3, 1)).has('buyUpgrade')).toBe(true)
    const { state } = applyAction(building(3, 1), { type: 'buyUpgrade', upgrade: 'shop-1' })
    expect(state.players[0]!.materials).toBe(0)
  })

  it('11.2, row 42 legalUpgrades prices each tier after the cut, never below 0', () => {
    expect(legalUpgrades(building(4), 0, 1)).toEqual([
      { upgrade: 'shop-1', cost: 4 },
      { upgrade: 'training-1', cost: 3 },
    ])
    expect(legalUpgrades(building(3), 1, 1)).toEqual([
      { upgrade: 'shop-1', cost: 3 },
      { upgrade: 'training-1', cost: 2 },
    ])
    expect(legalUpgrades(building(2), 1, 1)).toEqual([{ upgrade: 'training-1', cost: 2 }])
    expect(legalUpgrades(building(0), 10, 1)).toEqual([
      { upgrade: 'shop-1', cost: 0 },
      { upgrade: 'training-1', cost: 0 },
    ])
    const { state, events } = applyAction(building(0, 10), {
      type: 'buyUpgrade',
      upgrade: 'training-1',
    })
    expect(state.players[0]!.materials).toBe(0)
    expect(events.find((e) => e.type === 'upgradeBought')).toMatchObject({ cost: 0 })
  })

  it('Table 8 Architect buys 2 upgrades', () => {
    let s = building(7, 0, 2)
    s = applyAction(s, { type: 'buyUpgrade', upgrade: 'shop-1' }).state
    expect(s.active).toMatchObject({ buildsLeft: 1 })
    s = applyAction(s, { type: 'buyUpgrade', upgrade: 'training-1' }).state
    expect(s.upgrades).toEqual(['shop-1', 'training-1'])
    expect(s.active).toBeNull()
  })
})

describe('onBase (3.6, 6.8, row 16)', () => {
  it('row 16 every hex of the Base tile counts, the centre and each neighbour on the tile', () => {
    const s = home()
    const hexes = baseHexes(s)
    expect(hexes).toHaveLength(7)
    for (const hex of hexes) expect(onBase(withPlayer(s, { hex }))).toBe(true)
  })

  it('row 16 a hex off the Base tile does not count', () => {
    const s = home()
    const off = { q: 2, r: 0 }
    expect(baseHexes(s).some((h) => h.q === off.q && h.r === off.r)).toBe(false)
    expect(onBase(withPlayer(s, { hex: off }))).toBe(false)
  })

  it('3.6 a knocked-out figure on the base hex is not on the base', () => {
    const s = home()
    expect(onBase(s)).toBe(true)
    expect(onBase(withPlayer(s, { knockedOut: true }))).toBe(false)
  })

  it('3.6 a player still waiting to place a figure is not on the base', () => {
    const s = home()
    expect(onBase({ ...s, unplaced: [s.players[0]!.id] })).toBe(false)
  })

  it('6.8 it asks about the current player, not the first seat', () => {
    const s = home()
    const p1 = s.players[0]!
    const p2 = { ...p1, id: 'p2', hex: { q: 2, r: 0 } }
    const two: GameState = { ...s, players: [p1, p2] }
    expect(onBase({ ...two, current: 0 })).toBe(true)
    expect(onBase({ ...two, current: 1 })).toBe(false)
    expect(onBase({ ...two, players: [p2, p1], current: 1 })).toBe(true)
  })

  it('leaves the state unchanged', () => {
    const s = home()
    const before = JSON.stringify(s)
    onBase(s)
    expect(JSON.stringify(s)).toBe(before)
  })
})

describe('Shop (6.8, 11.5, 13.1, 18.1)', () => {
  /** Round 1 Prepare on the base with 1 card in hand and the Shop open with Level 1 offers. */
  const shopping = (currency: number, upgrades = ['shop-1']) => {
    const s = home({ upgrades })
    const cards = s.supplies.cards['1']!
    const opened: GameState = {
      ...s,
      shopOffers: cards.slice(0, 3),
      supplies: { ...s.supplies, cards: { ...s.supplies.cards, '1': cards.slice(3) } },
    }
    return withPlayer(opened, { currency, hand: [{ id: 'h1', def: 'starter-move' }] })
  }

  it('6.8 [006] on the base with the Shop open, every affordable offer can be bought', () => {
    const s = shopping(3)
    const buys = legalActions(s).filter((a) => a.type === 'buyCard')
    expect(buys).toHaveLength(3)
    expect(legalActions(s)[0]!.type).not.toBe('buyCard')
  })

  it('6.8 two offers of the same card give one buy action', () => {
    const s = shopping(3)
    const [a, b] = s.shopOffers
    const twice = { ...s, shopOffers: [a!, a!, b!] }
    const buys = legalActions(twice).filter((x) => x.type === 'buyCard')
    expect(buys).toEqual([
      { type: 'buyCard', card: a },
      { type: 'buyCard', card: b },
    ])
  })

  it('6.8 not off the base, and not without enough currency', () => {
    expect(types(shopping(2)).has('buyCard')).toBe(false)
    expect(types(withPlayer(shopping(3), { hex: { q: 2, r: 0 } })).has('buyCard')).toBe(false)
  })

  it('6.8 row 16 buying works from any hex of the Base tile', () => {
    expect(types(withPlayer(shopping(3), { hex: { q: 0, r: 1 } })).has('buyCard')).toBe(true)
  })

  it('13.1, 11.5 a bought card goes to the discard pile and its offer is replaced at once', () => {
    const s = shopping(3)
    const card = s.shopOffers[0]!
    const { state } = applyAction(s, { type: 'buyCard', card })
    const p = state.players[0]!
    expect(p.currency).toBe(0)
    expect(p.discard.at(-1)).toEqual({ id: 'c11', def: card })
    expect(state.shopOffers).toHaveLength(3)
    expect(state.shopOffers).not.toContain(card)
  })

  it('13.1 each buy adds 1 to the cards bought count', () => {
    const s = shopping(6)
    const once = applyAction(s, { type: 'buyCard', card: s.shopOffers[0]! }).state
    expect(once.progress.cardsBought).toBe(s.progress.cardsBought + 1)
    const twice = applyAction(once, { type: 'buyCard', card: once.shopOffers[0]! }).state
    expect(twice.progress.cardsBought).toBe(s.progress.cardsBought + 2)
  })

  it('6.8, 13.1 the cardBought event gives the cost paid, and each buy gets a new instance id', () => {
    const s = shopping(6)
    const card = s.shopOffers[0]!
    const cost = s.content.cards.find((c) => c.id === card)!.cost
    const once = applyAction(s, { type: 'buyCard', card })
    expect(once.events.find((e) => e.type === 'cardBought')).toEqual({
      type: 'cardBought',
      rule: '6.8, 13.1',
      player: 'p1',
      card,
      instance: `c${s.nextCardId}`,
      cost,
    })
    expect(once.state.nextCardId).toBe(s.nextCardId + 1)
    const twice = applyAction(once.state, { type: 'buyCard', card: once.state.shopOffers[0]! })
    const ids = twice.state.players[0]!.discard.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('11.5 buying 1 of 2 offers of the same card leaves the other on offer', () => {
    const base = shopping(3)
    const [a, b] = base.shopOffers
    const s = { ...base, shopOffers: [a!, a!, b!] }
    const { state } = applyAction(s, { type: 'buyCard', card: a! })
    expect(state.shopOffers.filter((c) => c === a)).toHaveLength(1)
    expect(state.shopOffers).toHaveLength(3)
  })

  it('11.5 a refill takes the new offer off the top of its supply', () => {
    const s = shopping(3)
    const supply = s.supplies.cards['1']!
    const { state, events } = applyAction(s, { type: 'buyCard', card: s.shopOffers[0]! })
    expect(events.find((e) => e.type === 'offerAdded')).toMatchObject({ card: supply[0] })
    expect(state.shopOffers.at(-1)).toBe(supply[0])
    expect(state.supplies.cards['1']).toEqual(supply.slice(1))
  })

  it('11.5 with every open level empty, a buy leaves fewer offers', () => {
    const base = shopping(3)
    const s = {
      ...base,
      supplies: { ...base.supplies, cards: { ...base.supplies.cards, '1': [] } },
    }
    const { state, events } = applyAction(s, { type: 'buyCard', card: s.shopOffers[0]! })
    expect(state.shopOffers).toHaveLength(2)
    expect(events.some((e) => e.type === 'offerAdded')).toBe(false)
  })

  it('11.5 with Shop II open, new offers come from Level 2', () => {
    const s = shopping(3, ['shop-1', 'shop-2'])
    const { events } = applyAction(s, { type: 'buyCard', card: s.shopOffers[0]! })
    expect(events.find((e) => e.type === 'offerAdded')).toMatchObject({ level: '2' })
  })

  it('11.5 row 41 an empty level falls back to the next lower level', () => {
    const base = shopping(3, ['shop-1', 'shop-2'])
    const s = {
      ...base,
      supplies: { ...base.supplies, cards: { ...base.supplies.cards, '2': [] } },
    }
    const { events } = applyAction(s, { type: 'buyCard', card: s.shopOffers[0]! })
    expect(events.find((e) => e.type === 'offerAdded')).toMatchObject({ level: '1' })
  })

  it('18.1 replace-starter: after a buy the player returns 1 starter card', () => {
    const cfg = {
      ...config,
      options: { ...config.options, boughtCards: 'replace-starter' as const },
    }
    const s = { ...shopping(3), config: cfg }
    const { state } = applyAction(s, { type: 'buyCard', card: s.shopOffers[0]! })
    expect(state.pendingReturn).toBe('p1')
    const returns = legalActions(state)
    expect(returns.every((a) => a.type === 'returnStarter')).toBe(true)
    const returned = applyAction(state, returns[0]!)
    const after = returned.state
    const p = after.players[0]!
    const card = [...state.players[0]!.deck, ...state.players[0]!.discard].find(
      (c) => c.id === (returns[0] as { card: string }).card,
    )!
    // The event names the card's definition: the instance is gone from the state.
    expect(returned.events.find((e) => e.type === 'starterReturned')).toMatchObject({
      card: card.id,
      def: card.def,
    })
    // 10 starter cards and 1 card in hand, +1 bought, -1 returned.
    expect([...p.deck, ...p.discard, ...p.hand]).toHaveLength(11)
    expect(after.pendingReturn).toBeNull()
  })

  it('core loop v2 replace-starter never takes a deck below deck.minimumSize', () => {
    const cfg = {
      ...config,
      options: { ...config.options, boughtCards: 'replace-starter' as const },
    }
    const base = { ...shopping(3), config: cfg }
    const p = base.players[0]!
    // 8 in the discard pile + 1 in hand + the bought card = 10: nothing is returned.
    const small = withPlayer(base, { discard: p.discard.slice(0, 8) })
    const { state } = applyAction(small, { type: 'buyCard', card: small.shopOffers[0]! })
    expect(state.pendingReturn).toBeNull()
    expect(state.players[0]!.discard).toHaveLength(9)
  })

  it('18.1 core loop v2 returnableStarters counts hand and table cards and offers only starters', () => {
    const s = home()
    const min = s.config.deck.minimumSize
    const bought = s.supplies.cards['1']![0]!
    const starters = Array.from({ length: min - 2 }, (_, i) => ({
      id: `s${i}`,
      def: 'starter-move',
    }))
    // min - 2 starters + 1 bought card in the discard pile, 1 in hand, 1 on the table: min + 1.
    const player = {
      ...s.players[0]!,
      deck: [],
      discard: [...starters, { id: 'b1', def: bought }],
      hand: [{ id: 'h1', def: 'starter-move' }],
      inPlay: [{ id: 't1', def: 'starter-gather' }],
    }
    expect(returnableStarters(player, s)).toEqual(starters.map((c) => c.id))
    // Without the table card the player is at the minimum: nothing is returned.
    expect(returnableStarters({ ...player, inPlay: [] }, s)).toEqual([])
  })

  it('18.1 a starter card in the deck can be returned, and it leaves the deck', () => {
    const cfg = {
      ...config,
      options: { ...config.options, boughtCards: 'replace-starter' as const },
    }
    const base = { ...shopping(3), config: cfg }
    const p = base.players[0]!
    // Half the starter cards in the deck, half in the discard pile.
    const s = withPlayer(base, { deck: p.discard.slice(0, 5), discard: p.discard.slice(5) })
    const bought = applyAction(s, { type: 'buyCard', card: s.shopOffers[0]! }).state
    const fromDeck = bought.players[0]!.deck[0]!.id
    expect(returnableStarters(bought.players[0]!, bought)).toContain(fromDeck)
    const after = applyAction(bought, { type: 'returnStarter', card: fromDeck }).state
    const q = after.players[0]!
    expect(q.deck.map((c) => c.id)).not.toContain(fromDeck)
    expect(q.deck).toHaveLength(4)
    expect(q.discard).toHaveLength(6)
  })
})

describe('Skill draft (10.8, 11.6-11.9)', () => {
  const due = (patch: Partial<GameState> = {}) =>
    home({ phase: 'combat', roundEnding: true, round: 2, upgrades: ['training-1'], ...patch })

  it('10.8 the draft happens on even rounds while the Training Ground is open', () => {
    expect(draftDue(due())).toBe(true)
    expect(draftDue(due({ round: 3 }))).toBe(false)
    expect(draftDue(due({ upgrades: [] }))).toBe(false)
    expect(draftDue(due({ draftedPlayers: ['p1'] }))).toBe(false)
  })

  it('10.8 with draft.everyNRounds 3 the draft comes on rounds 3 and 6, not 2 or 4', () => {
    const every3 = { ...config, draft: { ...config.draft, everyNRounds: 3 } }
    const at = (round: number) => draftDue(due({ round, config: every3 }))
    expect([2, 3, 4, 5, 6].map(at)).toEqual([false, true, false, false, true])
  })

  it('11.6-11.7 (draft.unpicked "supply") reveal the top 2 Skills, keep 1 for free, the other goes to the bottom', () => {
    const supply = { ...config, draft: { ...config.draft, unpicked: 'supply' as const } }
    const [s] = startDraft({ ...due(), config: supply })
    const [first, second] = s.draft!.options
    expect(s.supplies.skills['1']).toHaveLength(5)
    expect(legalActions(s)).toEqual([
      { type: 'draftSkill', skill: first },
      { type: 'draftSkill', skill: second },
    ])
    const { state, events } = applyAction(s, { type: 'draftSkill', skill: first! })
    expect(state.players[0]!.skills.at(-1)).toBe(first)
    expect(state.supplies.skills['1']!.at(-1)).toBe(second)
    expect(state.draft).toBeNull()
    expect(events.slice(0, 2)).toEqual([
      { type: 'skillToSupply', rule: '11.7', skill: second, level: '1' },
      { type: 'skillDrafted', rule: '11.7', player: 'p1', skill: first },
    ])
  })

  it('draft pool (designer 2026-10-09): the unkept Skill goes to the pool; the next draft offers 2 new Skills plus the pool', () => {
    expect(config.draft.unpicked).toBe('pool')
    const [s] = startDraft(due())
    const [first, second] = s.draft!.options
    expect(s.draft!.fromPool).toBeUndefined()
    const { state, events } = applyAction(s, { type: 'draftSkill', skill: first! })
    expect(state.players[0]!.draftPool).toEqual([second])
    expect(state.supplies.skills['1']).toHaveLength(5)
    expect(events).toContainEqual(
      expect.objectContaining({ type: 'skillPooled', rule: '11.7', skill: second, player: 'p1' }),
    )

    // The next draft: 2 new Skills from the supply, then the pool.
    const [next] = startDraft({ ...state, round: 4, draftedPlayers: [] })
    expect(next.draft!.options).toHaveLength(3)
    expect(next.draft!.options.at(-1)).toBe(second)
    expect(next.draft!.fromPool).toEqual([second])
    expect(next.players[0]!.draftPool).toEqual([])
    expect(next.supplies.skills['1']).toHaveLength(3)
    // Keeping the pool Skill: both new ones join the pool, so it keeps growing.
    const [n1, n2] = next.draft!.options
    const after = applyAction(next, { type: 'draftSkill', skill: second! }).state
    expect(after.players[0]!.skills.at(-1)).toBe(second)
    expect(after.players[0]!.draftPool).toEqual([n1, n2])
  })

  it('11.7 keeping 1 of 2 revealed copies of a Skill leaves the other copy unkept', () => {
    const base = due()
    const rest = base.supplies.skills['1']!.filter((s) => s !== 'cleave')
    const twin = {
      ...base,
      supplies: {
        ...base.supplies,
        skills: { ...base.supplies.skills, '1': ['cleave', 'cleave', ...rest] },
      },
    }
    const [s] = startDraft(twin)
    expect(s.draft!.options).toEqual(['cleave', 'cleave'])
    const pooled = applyAction(s, { type: 'draftSkill', skill: 'cleave' }).state
    expect(pooled.players[0]!.skills.at(-1)).toBe('cleave')
    expect(pooled.players[0]!.draftPool).toEqual(['cleave'])

    const supply = { ...config, draft: { ...config.draft, unpicked: 'supply' as const } }
    const [t] = startDraft({ ...twin, config: supply })
    const bottom = applyAction(t, { type: 'draftSkill', skill: 'cleave' }).state
    expect(bottom.supplies.skills['1']!.at(-1)).toBe('cleave')
    expect(bottom.supplies.skills['1']).toHaveLength(rest.length + 1)
  })

  it('draft pool: with the supply empty, the pool alone is offered', () => {
    const base = withPlayer(due(), { draftPool: ['cleave', 'dodge'] })
    const s = {
      ...base,
      supplies: { ...base.supplies, skills: { ...base.supplies.skills, '1': [] } },
    }
    const [after, events] = startDraft(s)
    expect(after.draft!.options).toEqual(['cleave', 'dodge'])
    expect(events[0]).toMatchObject({ type: 'draftStarted' })
  })

  it('draft pool: a pool-only draft names the open Training Ground level', () => {
    const base = withPlayer(due({ upgrades: ['training-1', 'training-2'] }), {
      draftPool: ['cleave'],
    })
    const empty = { ...base.supplies.skills, '1': [], '2': [] }
    const [after, events] = startDraft({ ...base, supplies: { ...base.supplies, skills: empty } })
    expect(after.draft!.level).toBe('2')
    expect(events[0]).toMatchObject({ type: 'draftStarted', level: '2', options: ['cleave'] })
  })

  it('11.8 an empty supply falls back to the next lower level', () => {
    const base = due({ upgrades: ['training-1', 'training-2'] })
    const s = {
      ...base,
      supplies: { ...base.supplies, skills: { ...base.supplies.skills, '2': [] } },
    }
    expect(startDraft(s)[0].draft!.level).toBe('1')
  })

  it('11.9 [006] with 6 drafted Skills the kept Skill replaces 1 drafted Skill', () => {
    const drafted = ['cleave', 'bulwark', 'renewal', 'aimed-shot', 'spellblade', 'dodge']
    const s0 = withPlayer(due(), { skills: ['strike', 'shot', 'mend', 'guard', ...drafted] })
    const [s] = startDraft(s0)
    const kept = s.draft!.options[0]!
    const waiting = applyAction(s, { type: 'draftSkill', skill: kept }).state
    expect(legalActions(waiting).map((a) => a.type)).toEqual(Array(6).fill('replaceSkill'))
    const { state, events } = applyAction(waiting, { type: 'replaceSkill', skill: 'dodge' })
    expect(state.players[0]!.skills).toContain(kept)
    expect(state.players[0]!.skills).not.toContain('dodge')
    expect(state.supplies.skills['1']!.at(-1)).toBe('dodge')
    expect(events.slice(0, 3)).toEqual([
      { type: 'skillReplaced', rule: '11.9', player: 'p1', skill: 'dodge' },
      { type: 'skillToSupply', rule: '11.7', skill: 'dodge', level: '1' },
      { type: 'skillDrafted', rule: '11.9', player: 'p1', skill: kept },
    ])
  })

  it('11.9 the replaced Skill goes to the bottom of its own level supply, not the drafted level', () => {
    const drafted = ['cleave', 'bulwark', 'renewal', 'aimed-shot', 'spellblade', 'dodge']
    const s0 = withPlayer(due({ upgrades: ['training-1', 'training-2'] }), {
      skills: ['strike', 'shot', 'mend', 'guard', ...drafted],
    })
    const [s] = startDraft(s0)
    expect(s.draft!.level).toBe('2')
    const kept = s.draft!.options[0]!
    const waiting = applyAction(s, { type: 'draftSkill', skill: kept }).state
    const { state } = applyAction(waiting, { type: 'replaceSkill', skill: 'dodge' })
    expect(state.supplies.skills['1']!.at(-1)).toBe('dodge')
    expect(state.supplies.skills['2']).not.toContain('dodge')
  })

  it('11.9 with 0 draft slots there is no draft (nothing to replace)', () => {
    const cfg = { ...config, player: { ...config.player, draftSlots: 0 } }
    const [s, events] = startDraft({ ...due(), config: cfg })
    expect(s.draft).toBeNull()
    expect(s.draftedPlayers).toEqual(['p1'])
    expect(events).toEqual([])
  })

  it('11.8 row 50 with every open Skill supply empty the draft is skipped', () => {
    const base = due()
    const empty = { ...base.supplies.skills, '1': [] }
    const [s, events] = startDraft({ ...base, supplies: { ...base.supplies, skills: empty } })
    expect(s.draft).toBeNull()
    expect(events[0]).toMatchObject({ type: 'draftSkipped' })
  })

  it('11.9 with fullBoardDraft "skip" a full board has no draft', () => {
    const cfg = { ...config, rulings: { ...config.rulings, fullBoardDraft: 'skip' as const } }
    const drafted = ['cleave', 'bulwark', 'renewal', 'aimed-shot', 'spellblade', 'dodge']
    const s = withPlayer(
      { ...due(), config: cfg },
      {
        skills: ['strike', 'shot', 'mend', 'guard', ...drafted],
      },
    )
    const [after] = startDraft(s)
    expect(after.draft).toBeNull()
    expect(after.draftedPlayers).toEqual(['p1'])
  })
})

describe('milestones and the end of the run (14, 17)', () => {
  it('17 each milestone is recorded once', () => {
    const s = home({
      round: 10,
      level: 5,
      upgrades: ['shop-1', 'shop-2', 'training-1'],
      progress: {
        elitesDefeated: 1,
        firedSkills: ['arcane-rain'],
        tilesRevealed: 10,
        cardsBought: 0,
        lastRevealRound: 9,
        capReachedRound: null,
      },
    })
    const [after, events] = checkMilestones(s, '10.10')
    expect(after.milestones).toEqual([
      'survive-round-5',
      'survive-round-10',
      'defeat-elite',
      'fire-arcane-rain',
      'buy-upgrades',
      'reveal-tiles',
      'reach-level',
    ])
    expect(events).toHaveLength(7)
    expect(checkMilestones(after, '10.10')[1]).toEqual([])
  })

  it('17 a milestone one short of its target is not reached; meeting the target reaches it', () => {
    const m = config.milestones
    const progress = {
      elitesDefeated: 0,
      firedSkills: ['strike'],
      tilesRevealed: m.tilesRevealed - 1,
      cardsBought: 0,
      lastRevealRound: 1,
      capReachedRound: null,
    }
    const short = home({
      round: m.surviveRounds[0]! - 1,
      level: m.level - 1,
      upgrades: defaultContent.upgrades.slice(0, m.upgradesBought - 1).map((u) => u.id),
      progress,
    })
    const [same, none] = checkMilestones(short, '10.10')
    expect(same).toBe(short)
    expect(none).toEqual([])
    const reached = (patch: Partial<GameState>) =>
      checkMilestones({ ...short, ...patch }, '10.10')[1].map((e) =>
        e.type === 'milestoneReached' ? e.milestone : e.type,
      )
    expect(reached({ round: m.surviveRounds[0]! })).toEqual([`survive-round-${m.surviveRounds[0]}`])
    expect(reached({ level: m.level })).toEqual(['reach-level'])
    expect(
      reached({
        upgrades: defaultContent.upgrades.slice(0, m.upgradesBought).map((u) => u.id),
      }),
    ).toEqual(['buy-upgrades'])
    expect(reached({ progress: { ...progress, tilesRevealed: m.tilesRevealed } })).toEqual([
      'reveal-tiles',
    ])
    expect(reached({ progress: { ...progress, elitesDefeated: 1 } })).toEqual(['defeat-elite'])
    expect(reached({ progress: { ...progress, firedSkills: ['strike', m.skillFired] } })).toEqual([
      `fire-${m.skillFired}`,
    ])
  })

  it('17 the milestones a run can record are the ones /play, /config and the sim list', () => {
    const met = (cfg: GameConfig) =>
      home(
        {
          round: Math.max(...cfg.milestones.surviveRounds),
          level: cfg.milestones.level,
          upgrades: defaultContent.upgrades
            .slice(0, cfg.milestones.upgradesBought)
            .map((u) => u.id),
          progress: {
            elitesDefeated: 1,
            firedSkills: [cfg.milestones.skillFired],
            tilesRevealed: cfg.milestones.tilesRevealed,
            cardsBought: 0,
            lastRevealRound: 1,
            capReachedRound: null,
          },
        },
        cfg,
      )
    const custom: GameConfig = {
      ...config,
      milestones: { ...config.milestones, surviveRounds: [3, 8], skillFired: 'cleave' },
    }
    for (const cfg of [config, custom])
      expect(checkMilestones(met(cfg), '10.10')[0].milestones).toEqual(milestoneIds(cfg.milestones))
  })

  it('14.3 the run end records the milestones reached', () => {
    const s = home({ round: 5, phase: 'ended', endedBecause: 'base' })
    const [after, events] = advance(s)
    expect(after.milestones).toEqual(['survive-round-5'])
    expect(events[0]).toMatchObject({ type: 'milestoneReached', rule: '14.3' })
  })

  it('10.10 milestones are examined when the round advances', () => {
    const s = home({ phase: 'combat', roundEnding: true, round: 4 })
    const p = s.players[0]!
    const [after, events] = advance(
      withPlayer(s, { orientation: 'top', deck: p.discard, discard: [] }),
    )
    expect(after.round).toBe(5)
    expect(events).toContainEqual(
      expect.objectContaining({ type: 'milestoneReached', milestone: 'survive-round-5' }),
    )
  })
})
