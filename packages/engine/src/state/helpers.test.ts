import { defaultContent } from '@survival/content'
import { describe, expect, it } from 'vitest'
import { createGame } from '../api/createGame.ts'
import type { GameEvent } from '../events/events.ts'
import {
  cardDef,
  currentPlayer,
  enemyDef,
  handSize,
  skillDef,
  updateCurrentPlayer,
  withLog,
} from './helpers.ts'
import { LOG_LIMIT } from './types.ts'

/** A numbered event, so a test can tell which events the log kept. */
const event = (round: number): GameEvent => ({
  type: 'phaseStarted',
  rule: '5.1',
  phase: 'prepare',
  round,
})

describe('withLog', () => {
  it('returns the same state when there are no events', () => {
    const s = createGame(defaultContent.config, 1)
    expect(withLog(s, [])).toBe(s)
  })

  it('keeps the last LOG_LIMIT events, oldest dropped first, in order', () => {
    const s = createGame(defaultContent.config, 1)
    const full = { ...s, log: Array.from({ length: LOG_LIMIT - 1 }, (_, i) => event(i)) }
    const log = full.log

    const next = withLog(full, [event(LOG_LIMIT - 1), event(LOG_LIMIT), event(LOG_LIMIT + 1)])

    expect(next.log).toHaveLength(LOG_LIMIT)
    expect(next.log[0]).toEqual(event(2))
    expect(next.log.at(-1)).toEqual(event(LOG_LIMIT + 1))
    expect(next.log.map((e) => (e.type === 'phaseStarted' ? e.round : -1))).toEqual(
      Array.from({ length: LOG_LIMIT }, (_, i) => i + 2),
    )
    expect(full.log).toBe(log)
    expect(full.log).toHaveLength(LOG_LIMIT - 1)
  })
})

describe('state lookups', () => {
  const s = createGame(defaultContent.config, 1, defaultContent, { players: 2 })

  it('names the seat a lookup cannot find, rather than returning nothing', () => {
    expect(currentPlayer(s).id).toBe(s.players[s.current]?.id)
    expect(() => currentPlayer({ ...s, current: 5 })).toThrow('No player at index 5')
  })

  it('changes only the current player', () => {
    const next = updateCurrentPlayer(s, (p) => ({ ...p, health: 0 }))
    expect(next.players.map((p) => p.health)).toEqual(
      s.players.map((p, i) => (i === s.current ? 0 : p.health)),
    )
  })

  it('finds a card, a Skill and an enemy by id, and names an unknown id', () => {
    expect(cardDef(s, 'starter-move').id).toBe('starter-move')
    expect(skillDef(s, 'mend').id).toBe('mend')
    expect(enemyDef(s, 'elite').id).toBe('elite')
    expect(() => cardDef(s, 'no-such-card')).toThrow('Unknown card "no-such-card"')
    expect(() => skillDef(s, 'fireball')).toThrow('Unknown Skill "fireball"')
    expect(() => enemyDef(s, 'dragon')).toThrow('Unknown enemy "dragon"')
  })

  it('reads the hand size of the chosen preset, not the first one', () => {
    const presets = s.config.deck.presets
    const [first] = presets
    if (!first) throw new Error('no deck preset')
    const other = { ...first, id: 'other-hand', handSize: first.handSize + 2 }
    const config = { ...s.config, deck: { ...s.config.deck, presets: [first, other] } }
    expect(handSize({ ...s, config })).toBe(first.handSize)
    const chosen = { ...config, deck: { ...config.deck, preset: 'other-hand' } }
    expect(handSize({ ...s, config: chosen })).toBe(first.handSize + 2)
    const unknown = { ...config, deck: { ...config.deck, preset: 'gone' } }
    expect(() => handSize({ ...s, config: unknown })).toThrow('Unknown deck preset "gone"')
  })
})
