import { defaultContent } from '@survival/content'
import { describe, expect, it } from 'vitest'
import { knockOut, returnKnockedOut } from '../src/combat/knockout.ts'
import { applyAction, createGame, legalActions, type GameState } from '../src/index.ts'
import { placedPlayers } from '../src/movement/move.ts'
import { advance } from '../src/phases/advance.ts'

const config = defaultContent.config

/** A 2-player run in round 1 Prepare: p1 on the base centre, p2 on (1,0). */
function duo(): GameState {
  let s = createGame(config, 4, defaultContent, { players: 2 })
  s = applyAction(s, { type: 'placeFigure', q: 0, r: 0 }).state
  return applyAction(s, { type: 'placeFigure', q: 1, r: 0 }).state
}

const grunt = (id: string, q: number, r: number) => ({
  id,
  kind: 'grunt',
  health: 2,
  hex: { q, r },
})

describe('knockout (core loop v2, row 55)', () => {
  it('Spec v2 14.2 a knocked-out player loses all guard, materials and currency and puts every card on the discard pile', () => {
    const s = duo()
    const p1 = s.players[0]!
    // Every pile holds cards: 2 in play (a Combat knockout), 3 in hand, 3 in the deck, 2 discarded.
    const cards = [...p1.hand, ...p1.deck, ...p1.discard, ...p1.inPlay]
    expect(cards).toHaveLength(10)
    const piles = {
      inPlay: cards.slice(0, 2),
      hand: cards.slice(2, 5),
      deck: cards.slice(5, 8),
      discard: cards.slice(8),
    }
    const [out, events] = knockOut(
      { ...s, players: [{ ...p1, ...piles, guard: 3, materials: 4, currency: 5 }, s.players[1]!] },
      'p1',
    )
    expect(out.players[0]).toMatchObject({
      knockedOut: true,
      health: 0,
      materials: 0,
      currency: 0,
      guard: 0,
    })
    expect(out.players[0]!.deck).toEqual([])
    expect(out.players[0]!.hand).toEqual([])
    expect(out.players[0]!.inPlay).toEqual([])
    expect(out.players[0]!.discard).toEqual([
      ...piles.inPlay,
      ...piles.hand,
      ...piles.deck,
      ...piles.discard,
    ])
    expect(out.active).toBeNull()
    expect(events).toEqual([
      { type: 'playerKnockedOut', rule: '14.2', player: 'p1', materialsLost: 4, currencyLost: 5 },
    ])
  })

  it('row 55 with knockout.loseMaterials off the materials stay', () => {
    const s = duo()
    const keep = { ...config, knockout: { ...config.knockout, loseMaterials: false } }
    const p1 = s.players[0]!
    const [out] = knockOut(
      { ...s, config: keep, players: [{ ...p1, materials: 4 }, s.players[1]!] },
      'p1',
    )
    expect(out.players[0]!.materials).toBe(4)
  })

  it('14.2 knocking out an unknown player id changes nothing and logs nothing', () => {
    const s = duo()
    const [out, events] = knockOut(s, 'p9')
    expect(out).toBe(s)
    expect(events).toEqual([])
  })

  it('14.2 knocking out a player already knocked out changes nothing and logs nothing', () => {
    const [once] = knockOut(duo(), 'p1')
    // p2 is mid-Move: a second knockout of p1 must not end it.
    const moving: GameState = {
      ...once,
      current: 1,
      active: { kind: 'move', hexesLeft: 2, ignoreEnemyCost: false },
    }
    const [twice, events] = knockOut(moving, 'p1')
    expect(twice).toBe(moving)
    expect(events).toEqual([])
  })

  it('core loop v2 a knocked-out figure is off the map: it blocks nothing and takes no turns', () => {
    const [out] = knockOut(duo(), 'p1')
    expect(placedPlayers(out).map((p) => p.id)).toEqual(['p2'])
    // Prepare passes to p2, the only player with turns.
    const [next] = advance({ ...out, turnFresh: false })
    expect(next.current).toBe(1)
  })

  it('14.2, core loop v2 a knockout in Prepare (a Prepare engagement) ends the Move in progress', () => {
    const moving: GameState = {
      ...duo(),
      active: { kind: 'move', hexesLeft: 2, ignoreEnemyCost: false },
    }
    const [out] = knockOut(moving, 'p1')
    expect(out.active).toBeNull()
    expect(out.phase).toBe('prepare')
  })

  it('3.8 with figuresPerHex 2 two knocked-out players both return when 1 hex is left', () => {
    const roomy = { ...config, rulings: { ...config.rulings, figuresPerHex: 2 } }
    const outer = [
      [1, 0],
      [1, -1],
      [0, -1],
      [-1, 0],
      [-1, 1],
      [0, 1],
    ] as const
    const [one] = knockOut({ ...duo(), config: roomy }, 'p1')
    const [both] = knockOut(one, 'p2')
    const full: GameState = { ...both, enemies: outer.map(([q, r], i) => grunt(`e${i + 1}`, q, r)) }
    const [back] = returnKnockedOut(full)
    expect(back.unplaced).toEqual(['p1', 'p2'])
  })

  it('4.6 with 1 free Base tile place two knocked-out players: the first in seat order returns, the next waits', () => {
    const outer = [
      [1, 0],
      [1, -1],
      [0, -1],
      [-1, 0],
      [-1, 1],
      [0, 1],
    ] as const
    const [one] = knockOut(duo(), 'p1')
    const [both] = knockOut(one, 'p2')
    // Only the base centre is free: an enemy on each of the 6 outer Base tile hexes.
    const full: GameState = { ...both, enemies: outer.map(([q, r], i) => grunt(`e${i + 1}`, q, r)) }
    const [back, events] = returnKnockedOut(full)
    expect(back.unplaced).toEqual(['p1'])
    expect(back.players.map((p) => p.knockedOut)).toEqual([false, true])
    expect(events).toEqual([
      { type: 'playerReturned', rule: '4.6', player: 'p1', health: 8 },
      { type: 'returnDelayed', rule: '4.6', player: 'p2' },
    ])
  })

  it('row 55 at the round start a knocked-out player comes back with half health, rounded up', () => {
    const [out] = knockOut(duo(), 'p1')
    const [back, events] = returnKnockedOut(out)
    expect(back.players[0]).toMatchObject({ knockedOut: false, health: 8 })
    expect(back.unplaced).toEqual(['p1'])
    expect(events).toEqual([{ type: 'playerReturned', rule: '4.6', player: 'p1', health: 8 }])
    // The returning player chooses a free Base tile hex: not p2's hex, not an enemy's.
    const crowded: GameState = { ...back, enemies: [grunt('e1', 0, 1)] }
    const hexes = legalActions({ ...crowded, current: 0 }).map((a) =>
      a.type === 'placeFigure' ? `${a.q},${a.r}` : a.type,
    )
    expect(hexes).toHaveLength(5)
    expect(hexes).not.toContain('1,0')
    expect(hexes).not.toContain('0,1')
  })

  it('3.8 a Base tile hex holding more figures than the limit takes no free place from the other hexes', () => {
    let s = createGame(config, 4, defaultContent, { players: 3 })
    s = applyAction(s, { type: 'placeFigure', q: 0, r: 0 }).state
    s = applyAction(s, { type: 'placeFigure', q: 1, r: 0 }).state
    s = applyAction(s, { type: 'placeFigure', q: -1, r: 0 }).state
    const [out] = knockOut(s, 'p3')
    // p1 and p2 both on the base centre (2 figures, limit 1), an enemy on 5 of the 6 outer
    // Base tile hexes: the one free place left is (0,1), so p3 returns.
    const outer = [
      [1, 0],
      [1, -1],
      [0, -1],
      [-1, 0],
      [-1, 1],
    ] as const
    const crowded: GameState = {
      ...out,
      enemies: outer.map(([q, r], i) => grunt(`e${i + 1}`, q, r)),
      players: out.players.map((p) => (p.id === 'p2' ? { ...p, hex: { q: 0, r: 0 } } : p)),
    }
    expect(crowded.config.rulings.figuresPerHex).toBe(1)
    expect(placedPlayers(crowded).filter((p) => p.hex?.q === 0 && p.hex?.r === 0)).toHaveLength(2)
    const [back, events] = returnKnockedOut(crowded)
    expect(back.unplaced).toEqual(['p3'])
    expect(events).toEqual([{ type: 'playerReturned', rule: '4.6', player: 'p3', health: 8 }])
  })

  it('row 55 with no free Base tile hex the player stays knocked out for that round', () => {
    const [out] = knockOut(duo(), 'p1')
    // p2 on the base centre and an enemy on each of the 6 outer Base tile hexes.
    const outer = [
      [1, 0],
      [1, -1],
      [0, -1],
      [-1, 0],
      [-1, 1],
      [0, 1],
    ] as const
    const full: GameState = {
      ...out,
      enemies: outer.map(([q, r], i) => grunt(`e${i + 1}`, q, r)),
      players: [out.players[0]!, { ...out.players[1]!, hex: { q: 0, r: 0 } }],
    }
    const [still, events] = returnKnockedOut(full)
    expect(still.players[0]!.knockedOut).toBe(true)
    expect(still.unplaced).toEqual([])
    expect(events).toEqual([{ type: 'returnDelayed', rule: '4.6', player: 'p1' }])
  })

  it('row 55 a player whose return waits holds a full deck but draws no hand in Prepare or Combat', () => {
    const [out] = knockOut(duo(), 'p1')
    const outer = [
      [1, 0],
      [1, -1],
      [0, -1],
      [-1, 0],
      [-1, 1],
      [0, 1],
    ] as const
    // The round end turned p1's discard pile into the deck (10.6), then the return waited:
    // p2 on the base centre and an enemy on each of the 6 outer Base tile hexes.
    const full: GameState = {
      ...out,
      enemies: outer.map(([q, r], i) => grunt(`e${i + 1}`, q, r)),
      players: out.players.map((p) =>
        p.id === 'p1'
          ? { ...p, deck: [...p.discard], discard: [] }
          : { ...p, hex: { q: 0, r: 0 }, hand: [], deck: [...p.hand, ...p.deck] },
      ),
    }
    const [still] = returnKnockedOut(full)
    expect(still.players[0]!.knockedOut).toBe(true)
    expect(still.players[0]!.deck).toHaveLength(10)
    for (const phase of ['prepare', 'combat'] as const) {
      const start: GameState = { ...still, phase, current: 0, turnFresh: true }
      const [next, events] = advance(start)
      expect(next.current).toBe(1)
      expect(next.players[0]!.hand).toEqual([])
      expect(next.players[0]!.deck).toEqual(still.players[0]!.deck)
      expect(next.players[1]!.hand.length).toBeGreaterThan(0)
      expect(
        events.filter((e) => e.type === 'cardsDrawn').map((e) => 'player' in e && e.player),
      ).toEqual(['p2'])
    }
  })
})

describe('knockout return order (core loop v2)', () => {
  it('4.6 a returning figure placed last by seat 2 hands the round back to seat 1, who draws first', () => {
    const s = duo()
    // A round start: no hands drawn yet, p2 knocked out and back, waiting to place the figure.
    const fresh: GameState = {
      ...s,
      current: 0,
      turnFresh: true,
      players: s.players.map((p) => ({ ...p, hand: [], deck: [...p.hand, ...p.deck] })),
    }
    const [out] = knockOut(fresh, 'p2')
    // The round end turned p2's discard pile into the deck (10.6), so both players have cards.
    const turned: GameState = {
      ...out,
      players: out.players.map((p) =>
        p.id === 'p2' ? { ...p, deck: [...p.discard], discard: [] } : p,
      ),
    }
    const [back] = returnKnockedOut(turned)
    expect(back.players[1]!.deck.length).toBeGreaterThan(0)
    expect(back.unplaced).toEqual(['p2'])
    const [waiting] = advance(back)
    expect(waiting.current).toBe(1)
    expect(legalActions(waiting).every((a) => a.type === 'placeFigure')).toBe(true)
    const { state: placed, events } = applyAction(waiting, { type: 'placeFigure', q: 0, r: 1 })
    expect(placed.unplaced).toEqual([])
    expect(placed.current).toBe(0)
    expect(placed.players[0]!.hand.length).toBeGreaterThan(0)
    expect(placed.players[1]!.hand).toEqual([])
    expect(events[0]).toEqual({
      type: 'figurePlaced',
      rule: '4.6',
      player: 'p2',
      hex: { q: 0, r: 1 },
    })
    expect(events.slice(1).every((e) => !('player' in e) || e.player === 'p1')).toBe(true)
  })
})
