import { describe, expect, it } from 'vitest'
import type { Player } from '../state/types.ts'
import {
  clearPlayed,
  clearTable,
  discardFromHand,
  drawHand,
  ownedCards,
  playToTable,
  rotateDeck,
} from './deck.ts'

const card = (n: number) => ({ id: `c${n}`, def: 'starter-move' })

function player(deck: number, discard = 0): Player {
  return {
    id: 'p1',
    hex: { q: 0, r: 0 },
    health: 15,
    maxHealth: 15,
    dice: 1,
    skills: [],
    deck: Array.from({ length: deck }, (_, i) => card(i + 1)),
    hand: [],
    discard: Array.from({ length: discard }, (_, i) => card(100 + i)),
    inPlay: [],
    orientation: 'top',
    guard: 0,
    materials: 0,
    currency: 0,
    knockedOut: false,
  }
}

describe('deck', () => {
  it('6.1 draws a hand of the given size (3 here) from the top of the deck', () => {
    const [p, drawn] = drawHand(player(6), 3)
    expect(drawn).toEqual(['c1', 'c2', 'c3'])
    expect(p.deck.map((c) => c.id)).toEqual(['c4', 'c5', 'c6'])
  })

  it('6.5 with fewer than 3 cards, draws all of them', () => {
    const [p, drawn] = drawHand(player(2), 3)
    expect(drawn).toHaveLength(2)
    expect(p.deck).toHaveLength(0)
  })

  it('6.3 a played card goes on top of the discard pile', () => {
    const [p] = drawHand(player(3, 1), 3)
    const after = discardFromHand(p, 'c2')
    expect(after.discard[0]?.id).toBe('c2')
    expect(after.hand.map((c) => c.id)).toEqual(['c1', 'c3'])
  })

  it('7.8 step 10: played cards and the rest of the hand go to the discard pile', () => {
    const [p] = drawHand(player(3), 3)
    const after = clearTable(playToTable(p, 'c1'))
    expect(after.hand).toHaveLength(0)
    expect(after.inPlay).toHaveLength(0)
    expect(after.discard).toHaveLength(3)
  })

  it('6.3 the end of an engagement puts played cards on the discard pile, the last one on top', () => {
    const [p] = drawHand(player(3, 1), 3)
    const after = clearPlayed(playToTable(playToTable(p, 'c1'), 'c2'))
    expect(after.discard.map((c) => c.id)).toEqual(['c2', 'c1', 'c100'])
    expect(after.hand.map((c) => c.id)).toEqual(['c3'])
    expect(after.inPlay).toHaveLength(0)
  })

  it('10.6 turns the discard pile 180 degrees without a shuffle', () => {
    const p = player(0, 4)
    const [after] = rotateDeck(p, 'top', 1, false)
    expect(after.deck.map((c) => c.id)).toEqual(p.discard.map((c) => c.id))
    expect(after.orientation).toBe('top')
    expect(after.discard).toHaveLength(0)
  })

  it('7.1-7.2 shuffles the discard pile and turns it bottom-up for Combat', () => {
    const [after] = rotateDeck(player(0, 6), 'bottom', 7, true)
    expect(after.orientation).toBe('bottom')
    expect(after.deck).toHaveLength(6)
  })

  it('7.1, 10.6 turning the pile keeps the cards still in the deck, with or without a shuffle', () => {
    const p = player(2, 3)
    const ids = ownedCards(p)
      .map((c) => c.id)
      .sort()
    for (const shuffleFirst of [false, true]) {
      const [after] = rotateDeck(p, shuffleFirst ? 'bottom' : 'top', 7, shuffleFirst)
      expect(after.deck.map((c) => c.id).sort()).toEqual(ids)
      expect(after.discard).toHaveLength(0)
    }
  })

  it('5.4 owned cards counts every pile', () => {
    const [p] = drawHand(player(4, 2), 3)
    expect(ownedCards(playToTable(p, 'c1'))).toHaveLength(6)
  })

  it('6.4 a new hand goes after the cards still in hand', () => {
    const p = { ...player(4), hand: [card(9)] }
    const [after, drawn] = drawHand(p, 2)
    expect(drawn).toEqual(['c1', 'c2'])
    expect(after.hand.map((c) => c.id)).toEqual(['c9', 'c1', 'c2'])
  })

  it('6.3, 7.8 a card id not in the hand leaves the player unchanged', () => {
    const [p] = drawHand(player(3, 1), 2)
    expect(discardFromHand(p, 'c3')).toBe(p)
    expect(playToTable(p, 'c3')).toBe(p)
  })

  it('7.8 step 10: the hand lands above the played cards, the last card in hand on top', () => {
    const [p] = drawHand(player(3, 1), 3)
    const after = clearTable(playToTable(p, 'c1'))
    expect(after.discard.map((c) => c.id)).toEqual(['c3', 'c2', 'c1', 'c100'])
  })

  it('10.6 cards still in the deck go under the turned pile', () => {
    const [after, rng] = rotateDeck(player(2, 3), 'top', 7, false)
    expect(after.deck.map((c) => c.id)).toEqual(['c100', 'c101', 'c102', 'c1', 'c2'])
    expect(rng).toBe(7)
  })
})
