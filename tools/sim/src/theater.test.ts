import { defaultContent, GameConfigSchema, type GameConfig } from '@survival/content'
import { createGame, type GameEvent, type GameState } from '@survival/engine'
import { describe, expect, it, vi } from 'vitest'
import { playRun } from './run.ts'
import { frameOf, playTheater } from './theater.ts'

const botMock = vi.hoisted(() => ({ throws: false }))
vi.mock('@survival/bot', async (importOriginal) => {
  const bot = await importOriginal<typeof import('@survival/bot')>()
  return {
    ...bot,
    botChoice: (...args: Parameters<typeof bot.botChoice>) => {
      if (botMock.throws) throw new Error('bot failed')
      return bot.botChoice(...args)
    },
  }
})

const withCalendar = (system: NonNullable<GameConfig['calendar']>['system']): GameConfig =>
  GameConfigSchema.parse({
    ...defaultContent.config,
    calendar: { ...defaultContent.config.calendar, system },
  })

describe('Run Theater', () => {
  it('a recorded run ends in the same round, for the same cause, as the sim batch run', () => {
    for (const system of ['off', 'notoriety'] as const) {
      for (const seed of [1, 2, 3]) {
        const config = withCalendar(system)
        const batch = playRun(config, seed, { policy: 'defender' })
        const theater = playTheater(config, seed, { policy: 'defender' })
        expect([theater.endRound, theater.cause]).toEqual([batch.endRound, batch.cause])
      }
    }
  })

  it('7.3 records a frame per Combat: the round, the spawns, and the calendar day', () => {
    const run = playTheater(withCalendar('sundial'), 1, { policy: 'default' })
    expect(run.frames.map((f) => f.round)).toEqual(run.frames.map((_, i) => i + 1))
    expect(run.frames[0]?.day).toMatchObject({ name: 'Dawn', boons: ['respite'] })
    expect(run.frames[0]?.spawned).toBe(0)
    expect(playTheater(withCalendar('off'), 1).frames[0]?.day).toBeNull()
  })

  it('maxRounds 3 records the Combats of rounds 1-3 and stops as stalled in round 4', () => {
    const run = playTheater(withCalendar('off'), 1, { policy: 'defender', maxRounds: 3 })
    expect(run.frames.map((f) => f.round)).toEqual([1, 2, 3])
    expect([run.endRound, run.cause]).toEqual([4, 'stalled'])
  })

  it('the action cap grows with the seats: a 2-seat run stalls where the sim batch run does', () => {
    const config = withCalendar('off')
    const batch = playRun(config, 2, { policy: 'defender', seats: 2 })
    const theater = playTheater(config, 2, { policy: 'defender', seats: 2 })
    expect([theater.endRound, theater.cause]).toEqual([batch.endRound, batch.cause])
    expect([theater.endRound, theater.cause]).toEqual([20, 'stalled'])
  })

  it('a run whose bot throws ends with cause "error" in the round it reached', () => {
    botMock.throws = true
    try {
      const run = playTheater(withCalendar('off'), 1)
      expect(run).toEqual({ seed: 1, endRound: 1, cause: 'error', frames: [] })
    } finally {
      botMock.throws = false
    }
  })
})

describe('frameOf', () => {
  const start = createGame(withCalendar('off'), 1, undefined, { players: 2 })
  const [first, second] = start.players
  const hex = Object.values(start.map.hexes)[0]
  if (!first || !second || !hex) throw new Error('setup')
  const state: GameState = {
    ...start,
    round: 6,
    level: 3,
    milestones: ['first', 'second'],
    base: { health: 7, maxHealth: 25 },
    map: {
      ...start.map,
      hexes: {
        '2,-5': { ...hex, terrain: 'forest', site: null },
        '-1,3': { ...hex, terrain: 'plains', site: 'gathering-node' },
      },
    },
    enemies: [
      { id: 'e1', kind: 'grunt', health: 2, hex: { q: 1, r: -1 } },
      { id: 'e2', kind: 'elite', health: 5, hex: { q: -2, r: 0 } },
    ],
    defenses: [{ id: 'd1', kind: 'tower', health: 4, hex: { q: 0, r: 1 }, builder: first.id }],
    players: [
      { ...first, hex: { q: 0, r: 0 }, health: 3, maxHealth: 10, knockedOut: false },
      { ...second, hex: { q: 1, r: 0 }, health: 0, maxHealth: 12, knockedOut: true },
    ],
  }
  const spawned = (type: string, i: number) =>
    ({
      type,
      rule: '7.3',
      enemy: `s${i}`,
      grunt: `g${i}`,
      elite: `s${i}`,
      kind: 'grunt',
      hex: { q: 0, r: 0 },
      spilled: false,
    }) as unknown as GameEvent
  const events: GameEvent[] = [
    spawned('enemySpawned', 1),
    spawned('enemySpawned', 2),
    spawned('eliteReplaced', 3),
    { type: 'roundAdvanced', rule: '7.1', round: 6 },
    {
      type: 'calendarDay',
      rule: '7.3',
      system: 'sundial',
      day: 'Dusk',
      grunts: 2,
      elites: 1,
      extraElites: 0,
      boons: ['respite'],
      faces: ['skull', 'blank'],
    },
  ]

  it('copies the round, hexes, pieces, base, level and milestone count off the state', () => {
    expect(frameOf(state, events)).toEqual({
      round: 6,
      hexes: [
        [2, -5, 'forest', null],
        [-1, 3, 'plains', 'gathering-node'],
      ],
      enemies: [
        { q: 1, r: -1, kind: 'grunt', health: 2 },
        { q: -2, r: 0, kind: 'elite', health: 5 },
      ],
      defenses: [{ q: 0, r: 1, kind: 'tower', health: 4 }],
      players: [
        { q: 0, r: 0, health: 3, maxHealth: 10, knockedOut: false },
        { q: 1, r: 0, health: 0, maxHealth: 12, knockedOut: true },
      ],
      base: { health: 7, maxHealth: 25 },
      level: 3,
      spawned: 3,
      day: { name: 'Dusk', boons: ['respite'], faces: ['skull', 'blank'] },
      milestones: 2,
    })
  })

  it('7.3 counts spawns and elite swaps only, and gives no day without a calendarDay event', () => {
    const frame = frameOf(state, events.slice(2, 4))
    expect([frame.spawned, frame.day]).toEqual([1, null])
  })
})
