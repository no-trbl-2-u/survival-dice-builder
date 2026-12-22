import type { GameState } from '@survival/engine'
import { describe, expect, it } from 'vitest'
import { stepStatus } from './stepStatus.ts'

const state = (round: number, phase: GameState['phase']) => ({ round, phase }) as GameState

describe('stepStatus', () => {
  it('sums up an Autoplay in one line with the round the run ended in', () => {
    expect(stepStatus({ by: 'autoplay', actions: 312, events: 900 }, state(7, 'ended'))).toBe(
      'Autoplay: 312 actions. The run ended in round 7.',
    )
  })

  it('counts new events for a single step and names the round and phase', () => {
    expect(stepStatus({ by: 'action', actions: 1, events: 1 }, state(2, 'prepare'))).toBe(
      'Action: 1 new event. Round 2, Prepare.',
    )
    expect(stepStatus({ by: 'bot step', actions: 1, events: 4 }, state(3, 'combat'))).toBe(
      'Bot step: 4 new events. Round 3, Combat.',
    )
  })

  it('says a zero count in the plural', () => {
    expect(stepStatus({ by: 'autoplay', actions: 0, events: 0 }, state(9, 'ended'))).toBe(
      'Autoplay: 0 actions. The run ended in round 9.',
    )
    expect(stepStatus({ by: 'action', actions: 1, events: 0 }, state(1, 'setup'))).toBe(
      'Action: 0 new events. Round 1, Setup.',
    )
  })

  it('says when Autoplay was cut off at its action limit before the run ended', () => {
    expect(
      stepStatus({ by: 'autoplay', actions: 5000, events: 9000, limit: 5000 }, state(40, 'combat')),
    ).toBe('Autoplay: 5000 actions. Stopped at the 5000-action limit. Round 40, Combat.')
  })
})
