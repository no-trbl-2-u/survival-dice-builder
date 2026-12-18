import { defaultContent } from '@survival/content'
import {
  applyAction,
  createGame,
  legalActions,
  type Exchange,
  type GameState,
} from '@survival/engine'
import { describe, expect, it } from 'vitest'
import { hexName } from '../map/places.ts'
import { enemyName } from '../names/pieceNames.ts'
import { actionHex, describeAction } from './describeAction.ts'

describe('describeAction', () => {
  it('labels the start hexes by place, the centre first', () => {
    const state = createGame(defaultContent.config, 1)
    const labels = legalActions(state).map((a) => describeAction(a, state))
    expect(labels).toHaveLength(7)
    expect(labels[0]).toBe('Place your figure on Plains, base, the base center')
    expect(
      labels
        .slice(1)
        .every((l) =>
          /^Place your figure on Plains, 1 hex (north|south|east|west)(-east|-west)? of the base center$/.test(
            l,
          ),
        ),
    ).toBe(true)
    expect(new Set(labels).size).toBe(7)
  })

  it('labels a step off the map edge as a reveal', () => {
    const start = createGame(defaultContent.config, 1)
    const placed = applyAction(start, { type: 'placeFigure', q: 1, r: 0 }).state
    const state = {
      ...placed,
      active: { kind: 'move' as const, hexesLeft: 2, ignoreEnemyCost: false },
    }
    expect(describeAction({ type: 'moveTo', q: 2, r: 0 }, state)).toBe(
      'Step off the map edge, 1 hex south-east: reveal a tile; its spawn nodes get enemies at each Combat',
    )
  })

  it('labels a Tower tie choice by the Tower place, the enemy, its place, and its health', () => {
    const start = createGame(defaultContent.config, 1)
    const placed = applyAction(start, { type: 'placeFigure', q: 0, r: 0 }).state
    const state = {
      ...placed,
      enemies: [{ id: 'e3', kind: 'grunt', health: 2, hex: { q: 1, r: 0 } }],
      defenses: [{ id: 'd1', kind: 'tower', hex: { q: 0, r: -1 }, health: 3, builder: 'p1' }],
    }
    const label = describeAction({ type: 'chooseTowerTarget', tower: 'd1', enemy: 'e3' }, state)
    expect(label).toMatch(
      /^Tower on .+, 1 hex north of the base center shoots grunt, .+ on .+, 2 health$/,
    )
    expect(label).not.toContain('d1')
  })

  it('labels every legal action of round 1 Prepare with the card name', () => {
    const start = createGame(defaultContent.config, 1)
    const state = applyAction(start, legalActions(start)[0]!).state
    const labels = legalActions(state).map((a) => describeAction(a, state))
    expect(labels.length).toBeGreaterThan(0)
    expect(labels.every((l) => /^(Play|Discard) (Move|Gather|Build|Rest)/.test(l))).toBe(true)
  })

  it('labels dice and Skills', () => {
    const base = createGame(defaultContent.config, 1)
    const state = {
      ...base,
      phase: 'combat' as const,
      exchange: {
        step: 'assign' as const,
        dice: [{ face: 'Star' as const, kept: false }],
        rollsUsed: 1,
        rerollsLeft: 0,
        rerolled: [],
        bonusDamage: 0,
        ignoreHits: 0,
        assignments: [],
        queue: [],
      },
    }
    expect(
      describeAction(
        { type: 'assignDie', die: 0, skill: 'strike', use: 0, slot: 0, asFace: 'Sword' },
        state,
      ),
    ).toBe('Put die 1 (Star) on Strike as Sword')
  })

  it('labels a Skill draft option "Keep <Skill>", as /play does', () => {
    const state = createGame(defaultContent.config, 1)
    const def = defaultContent.skills[0]!
    const label = describeAction({ type: 'draftSkill', skill: def.id }, state)
    expect(label).toBe(`Keep ${def.name}`)
  })

  it('names moves and builds by place and direction, and keeps the coordinate apart', () => {
    const base = createGame(defaultContent.config, 1)
    const move = { type: 'moveTo' as const, q: 0, r: -1 }
    expect(describeAction(move, base)).toMatch(/^Move to (open ground|[A-Z][a-z]+.*), 1 hex north$/)
    expect(actionHex(move)).toEqual({ q: 0, r: -1 })
    expect(actionHex({ type: 'stopMoving' })).toBeNull()
  })
})

describe('describeAction, every label', () => {
  /** A solo run with the figure on the base center and the starter hand dealt. */
  function placed(): GameState {
    const start = createGame(defaultContent.config, 1)
    return applyAction(start, { type: 'placeFigure', q: 0, r: 0 }).state
  }

  /** A solo Combat exchange at `step` with the given dice. */
  function combat(dice: Exchange['dice'], rollsUsed = 1): GameState {
    const base = placed()
    return {
      ...base,
      phase: 'combat',
      exchange: {
        step: 'roll',
        dice,
        rollsUsed,
        rerollsLeft: 0,
        rerolled: [],
        bonusDamage: 0,
        ignoreHits: 0,
        assignments: [],
        queue: [],
      },
    }
  }

  const hand = (state: GameState) => state.players[0]!.hand

  it('names the card half by phase and falls back to the card id', () => {
    const state = placed()
    const card = hand(state)[0]!
    const name = defaultContent.cards.find((c) => c.id === card.def)!.name
    expect(describeAction({ type: 'playCard', card: card.id }, state)).toBe(`Play ${name} (top)`)
    expect(describeAction({ type: 'playCard', card: card.id }, { ...state, phase: 'combat' })).toBe(
      `Play ${name} (bottom)`,
    )
    expect(describeAction({ type: 'discardCard', card: 'gone' }, state)).toBe('Discard gone')
  })

  it('labels the dice steps, Keep or Release by the kept flag, and a die with no face', () => {
    const state = combat([
      { face: 'Star', kept: false },
      { face: 'Sword', kept: true },
    ])
    expect(describeAction({ type: 'toggleKeep', die: 0 }, state)).toBe('Keep die 1 (Star)')
    expect(describeAction({ type: 'toggleKeep', die: 1 }, state)).toBe('Release die 2 (Sword)')
    expect(describeAction({ type: 'rerollDie', die: 1 }, state)).toBe('Reroll die 2 (Sword)')
    expect(describeAction({ type: 'rerollDie', die: 4 }, state)).toBe('Reroll die 5')
    expect(describeAction({ type: 'unassignDie', die: 0 }, state)).toBe('Take back die 1 (Star)')
    expect(describeAction({ type: 'stopRolling' }, state)).toBe('Stop rolling')
    expect(describeAction({ type: 'endReroll' }, state)).toBe('Stop rerolling')
    expect(describeAction({ type: 'confirmAssignment' }, state)).toBe(
      'Confirm dice and fire Skills',
    )
  })

  it('counts the next roll against the configured roll limit', () => {
    const state = combat([{ face: 'Star', kept: false }], 1)
    expect(describeAction({ type: 'roll' }, state)).toBe('Roll again (roll 2 of 3)')
    const more = {
      ...state,
      config: { ...state.config, combat: { ...state.config.combat, maxRolls: 5 } },
    }
    expect(describeAction({ type: 'roll' }, more)).toBe('Roll again (roll 2 of 5)')
  })

  it('gives a target its health out of the kind maximum', () => {
    const state = {
      ...placed(),
      enemies: [{ id: 'e3', kind: 'grunt', health: 1, hex: { q: 1, r: 0 } }],
    }
    const name = enemyName(state, 'e3', { q: 0, r: 0 })
    expect(describeAction({ type: 'chooseTarget', enemy: 'e3' }, state)).toBe(
      `Target ${name}, 1 of 2 health`,
    )
  })

  it('names the seat that places in a two-player run', () => {
    const start = createGame(defaultContent.config, 1, defaultContent, { players: 2 })
    const second = { ...start, current: 1 }
    expect(describeAction({ type: 'placeFigure', q: 0, r: 0 }, start)).toMatch(
      /^Place Player 1's figure on /,
    )
    expect(describeAction({ type: 'placeFigure', q: 0, r: 0 }, second)).toMatch(
      /^Place Player 2's figure on /,
    )
  })

  it('labels the stop buttons', () => {
    const state = placed()
    expect(describeAction({ type: 'stopMoving' }, state)).toBe('Stop moving')
    expect(describeAction({ type: 'stopBuilding' }, state)).toBe('Stop building')
    expect(describeAction({ type: 'endCards' }, state)).toBe('Done adding cards')
  })

  it('names a defense to build, or its id when the content has no such defense', () => {
    const state = placed()
    expect(describeAction({ type: 'build', defense: 'barricade', q: 0, r: -1 }, state)).toMatch(
      /^Build Barricade on .+, 1 hex north$/,
    )
    expect(describeAction({ type: 'build', defense: 'moat', q: 0, r: -1 }, state)).toMatch(
      /^Build moat on /,
    )
    expect(actionHex({ type: 'build', defense: 'barricade', q: 0, r: -1 })).toEqual({ q: 0, r: -1 })
    expect(actionHex({ type: 'placeFigure', q: 1, r: 0 })).toEqual({ q: 1, r: 0 })
  })

  it('prices a Shop card, with "?" for a card the content lacks', () => {
    const state = placed()
    expect(describeAction({ type: 'buyCard', card: 'sprint' }, state)).toBe(
      'Buy Sprint (3 currency)',
    )
    expect(describeAction({ type: 'buyCard', card: 'nope' }, state)).toBe('Buy nope (? currency)')
  })

  it('names a starter to return from the deck or the discard pile', () => {
    const base = placed()
    const card = hand(base)[0]!
    const name = defaultContent.cards.find((c) => c.id === card.def)!.name
    const state = {
      ...base,
      players: base.players.map((p) => ({ ...p, deck: [], discard: [card] })),
    }
    expect(describeAction({ type: 'returnStarter', card: card.id }, state)).toBe(
      `Return starter ${name}`,
    )
  })

  it('labels a Skill swap by the Skill name', () => {
    expect(describeAction({ type: 'replaceSkill', skill: 'strike' }, placed())).toBe(
      'Replace Strike',
    )
  })

  it('reads each Combat option of a card, and its number when the card has none there', () => {
    const base = placed()
    const card = { id: 'c-move', def: 'starter-move' }
    const state = {
      ...base,
      players: base.players.map((p) => ({ ...p, hand: [card] })),
    }
    const option = (n: number) =>
      describeAction({ type: 'playOption', card: 'c-move', option: n }, state)
    expect(option(0)).toBe('Move: Move 2')
    expect(option(1)).toBe('Move: Engage')
    expect(option(4)).toBe('Move: option 5')
    expect(describeAction({ type: 'engage', card: 'c-move', option: 1 }, state)).toBe(
      'Move: Engage',
    )
  })

  it('places a Skill target and says when a one-target Skill hits nothing', () => {
    const state = {
      ...placed(),
      enemies: [{ id: 'e3', kind: 'grunt', health: 2, hex: { q: 1, r: 0 } }],
    }
    const name = enemyName(state, 'e3', { q: 0, r: 0 })
    const where = hexName(state, { q: 1, r: 0 })
    expect(
      describeAction({ type: 'resolveSkill', skill: 'strike', use: 0, enemy: 'e3' }, state),
    ).toBe(`Resolve Strike on ${name} (${where}, 2 health)`)
    expect(describeAction({ type: 'resolveSkill', skill: 'strike', use: 0 }, state)).toBe(
      'Resolve Strike (no enemy in range: no effect)',
    )
    expect(describeAction({ type: 'resolveSkill', skill: 'volley', use: 0 }, state)).toBe(
      'Resolve Volley',
    )
    expect(describeAction({ type: 'resolveSkill', skill: 'mend', use: 0 }, state)).toBe(
      'Resolve Mend',
    )
  })

  it('shows engine ids only on the call that asks for them', () => {
    const state = {
      ...placed(),
      enemies: [{ id: 'e3', kind: 'grunt', health: 2, hex: { q: 1, r: 0 } }],
    }
    const action = { type: 'chooseTarget' as const, enemy: 'e3' }
    expect(describeAction(action, state, { ids: true })).toContain('[e3]')
    expect(describeAction(action, state)).not.toContain('[e3]')
  })
})
