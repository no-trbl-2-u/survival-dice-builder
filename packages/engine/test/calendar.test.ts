import { defaultContent, type GameConfig } from '@survival/content'
import { describe, expect, it } from 'vitest'
import {
  applyBoons,
  calendarDay,
  nodeNearestBase,
  notorietyDay,
  notorietyRung,
  sundialDay,
  threatDiceCount,
  threatDiceDay,
} from '../src/enemies/calendar.ts'
import { spawnAtNodes, spawnCount } from '../src/enemies/spawning.ts'
import { createGame, type GameState } from '../src/index.ts'
import { hexKey } from '../src/hex.ts'
import { BASE_HEX, EMPTY_MAP, placeTile } from '../src/map/tiles.ts'

/** Event Calendar experiment (7.3, designer 2026-10-11): the 3 systems the model ranked first. */
const config = defaultContent.config
const tile = (id: string) => defaultContent.tiles.find((t) => t.id === id)!

const withCalendar = (system: NonNullable<GameConfig['calendar']>['system']): GameConfig => ({
  ...config,
  calendar: { ...config.calendar!, system },
})

/** Base tile and Stony Fields (1 spawn node), revealed in round 0, the player on the base. */
function board(
  system: NonNullable<GameConfig['calendar']>['system'],
  patch: Partial<GameState> = {},
): GameState {
  const s = createGame(withCalendar(system), 1)
  const map = placeTile(
    placeTile(EMPTY_MAP, tile('broken-village'), BASE_HEX, 0),
    tile('stony-fields'),
    { q: 2, r: 1 },
    0,
  )
  return {
    ...s,
    phase: 'combat',
    unplaced: [],
    map,
    enemies: [],
    nextEnemyId: 100,
    players: [{ ...s.players[0]!, hex: BASE_HEX }],
    ...patch,
  }
}

describe('Event Calendar off', () => {
  it('7.3 off plays the written rule: 1 enemy a node, no calendar event, no memory', () => {
    const s = board('off')
    const [day, after] = calendarDay(s)
    expect(day).toMatchObject({ grunts: 1, elites: 1, extraElites: 0, boons: [] })
    expect(after).toBe(s)
    const [spawned, events] = spawnAtNodes(s)
    expect(spawned.enemies).toHaveLength(1)
    expect(events.some((e) => e.type === 'calendarDay')).toBe(false)
    expect(spawned.calendarMark).toBeUndefined()
  })
})

describe('Sundial', () => {
  it('7.3 Sundial follows the ring: Dawn spawns nothing and rests; each lap adds 1 to raid days', () => {
    const days = [1, 2, 4, 7, 9, 10].map((round) => sundialDay(board('sundial', { round })))
    expect(days.map((d) => d.name)).toEqual([
      'Dawn',
      'Raid',
      'Harvest',
      'Blood Moon',
      'Dawn',
      'Raid',
    ])
    expect(days.map((d) => d.grunts)).toEqual([0, 1, 1, 1, 0, 2])
    expect(days[0]!.boons).toEqual(['respite'])
    expect(days[3]!.extraElites).toBe(1)
  })

  it('7.3 Sundial: a lap of eraEvery rounds ends on its last day; the next lap starts 1 enemy up', () => {
    expect(config.calendar!.sundial.eraEvery).toBe(8)
    const days = [8, 9, 10, 16, 17, 18].map((round) => sundialDay(board('sundial', { round })))
    expect(days.map((d) => d.name)).toEqual(['Raid', 'Dawn', 'Raid', 'Raid', 'Dawn', 'Raid'])
    expect(days.map((d) => d.grunts)).toEqual([1, 0, 2, 2, 0, 3])
    expect(days.map((d) => d.elites)).toEqual([1, 0, 2, 2, 0, 3])
  })

  it('7.3 Sundial Dawn: no enemy spawns, the player heals and the base is repaired', () => {
    const s = board('sundial', {
      round: 1,
      base: { health: 10, maxHealth: 20 },
    })
    const hurt = { ...s, players: [{ ...s.players[0]!, health: 5 }] }
    const [after, events] = spawnAtNodes(hurt)
    expect(after.enemies).toEqual([])
    expect(after.players[0]!.health).toBe(5 + config.calendar!.respite.heal)
    expect(after.base.health).toBe(10 + config.calendar!.respite.repair)
    expect(events.map((e) => e.type)).toEqual(['calendarDay', 'healed', 'baseRepaired'])
  })

  it('6.7 Sundial Harvest: every spent gathering node works again', () => {
    const s = board('sundial', { round: 4, spentNodes: [{ q: 3, r: 1 }] })
    expect(spawnAtNodes(s)[0].spentNodes).toEqual([])
  })
})

describe('Threat dice', () => {
  it('7.3 threat dice: 1 die, then 1 more every 3 rounds', () => {
    expect(
      [1, 3, 4, 7, 10].map((round) => threatDiceCount(board('threat-dice', { round }))),
    ).toEqual([1, 1, 2, 3, 4])
  })

  it('7.3 threat dice: each Raid adds 1 enemy a node; the roll advances the run RNG', () => {
    const s = board('threat-dice', { round: 10 })
    const [day, rng] = threatDiceDay(s)
    expect(day.faces).toHaveLength(4)
    expect(day.grunts).toBe(day.faces!.filter((f) => f === 'raid').length)
    expect(rng).not.toBe(s.rng)
    expect(threatDiceDay(s)).toEqual(threatDiceDay(s))
  })

  it('17 threat dice: a new milestone sets 1 die to Boon and is remembered', () => {
    const s = board('threat-dice', { round: 1, milestones: ['survive-5'] })
    const [day, , mark] = threatDiceDay(s)
    expect(day.faces).toEqual(['boon'])
    expect(day.boons).toEqual(['respite'])
    expect(mark).toBe(1)
    expect(threatDiceDay(s)[1]).toBe(s.rng)
    expect(threatDiceDay({ ...s, calendarMark: 1 })[1]).not.toBe(s.rng)
  })

  it('7.3 the calendarDay event carries the rolled faces; a system without dice carries none', () => {
    const dice = board('threat-dice', { round: 1, milestones: ['survive-5'] })
    const rolled = spawnAtNodes(dice)[1].find((e) => e.type === 'calendarDay')
    expect(rolled).toMatchObject({ system: 'threat-dice', faces: ['boon'] })
    const ring = spawnAtNodes(board('sundial', { round: 1 }))[1].find(
      (e) => e.type === 'calendarDay',
    )
    expect(ring).toMatchObject({ system: 'sundial', day: 'Dawn', faces: [] })
  })
})

describe('Notoriety ladder', () => {
  it('7.3 Notoriety climbs 1 rung every 3 rounds and 1 per milestone', () => {
    expect(notorietyRung(board('notoriety', { round: 7 }))).toBe(2)
    expect(notorietyRung(board('notoriety', { round: 7, milestones: ['a', 'b'] }))).toBe(4)
  })

  it('7.3 Notoriety: rung 1 starts on round 4, not round 3; rung 2 on round 7', () => {
    expect(config.calendar!.notoriety.rungEvery).toBe(3)
    expect([1, 3, 4, 6, 7].map((round) => notorietyRung(board('notoriety', { round })))).toEqual([
      0, 0, 1, 1, 2,
    ])
  })

  it('7.3 Notoriety: a new rung rests; rung 3 brings 1 elite and 1 more enemy a node', () => {
    const [day, mark] = notorietyDay(board('notoriety', { round: 10, calendarMark: 2 }))
    expect(mark).toBe(3)
    expect(day).toMatchObject({ grunts: 2, extraElites: 1, boons: ['respite'] })
    const [again] = notorietyDay(board('notoriety', { round: 10, calendarMark: 3 }))
    expect(again).toMatchObject({ grunts: 2, extraElites: 0, boons: [] })
  })

  it('7.3 Notoriety: the extra elite comes at the spawn node nearest the base', () => {
    const s = board('notoriety', { round: 10, calendarMark: 2 })
    const [after] = spawnAtNodes(s)
    expect(after.enemies.filter((e) => e.kind === 'elite')).toHaveLength(1)
    expect(after.calendarMark).toBe(3)
  })
})

describe('boons', () => {
  it('2.1, 14.2 Respite: a knocked-out player does not heal; health stops at the maximum', () => {
    const s = board('sundial')
    const out = { ...s.players[0]!, id: 'p2', knockedOut: true, health: 0 }
    const full = { ...s.players[0]!, health: s.players[0]!.maxHealth }
    const [after] = applyBoons({ ...s, players: [full, out] }, ['respite'])
    expect(after.players.map((p) => p.health)).toEqual([full.maxHealth, 0])
  })

  it('7.3 Respite: the base repair stops at the base maximum; a full base gets no repair', () => {
    expect(config.calendar!.respite.repair).toBeGreaterThan(1)
    const s = board('sundial', { base: { health: 19, maxHealth: 20 } })
    const [after, events] = applyBoons(s, ['respite'])
    expect(after.base.health).toBe(20)
    expect(events.filter((e) => e.type === 'baseRepaired')).toEqual([
      { type: 'baseRepaired', rule: '7.3', amount: 1, health: 20 },
    ])
    const [again, none] = applyBoons(after, ['respite'])
    expect(again.base.health).toBe(20)
    expect(none.some((e) => e.type === 'baseRepaired')).toBe(false)
  })
})

describe('limits and options with the calendar on', () => {
  it('10.5 calendar extra elites at the miniature limit turn the nearest grunt into an elite', () => {
    const s = board('notoriety', { round: 10, calendarMark: 2 })
    const full = {
      ...s,
      config: { ...s.config, miniatureLimit: 1 },
      enemies: [{ id: 'e1', kind: 'grunt', health: 2, hex: { q: 1, r: 1 } }],
    }
    const [after, events] = spawnAtNodes(full)
    expect(after.enemies).toHaveLength(1)
    expect(after.enemies[0]!.kind).toBe('elite')
    expect(events.some((e) => e.type === 'eliteReplaced')).toBe(true)
  })

  it('9.8 calendar: a second enemy on one node spills over', () => {
    const [after, events] = spawnAtNodes(board('sundial', { round: 10 }))
    expect(after.enemies).toHaveLength(2)
    expect(
      events
        .filter((e) => e.type === 'enemySpawned')
        .map((e) => e.type === 'enemySpawned' && e.spilled),
    ).toEqual([false, true])
  })

  it('7.3 threat dice with no Raid spawn nothing at any node, an elite spawn node included', () => {
    // Ash Waste has a spawn node and an elite spawn node.
    const map = placeTile(
      placeTile(EMPTY_MAP, tile('broken-village'), BASE_HEX, 0),
      tile('ash-waste'),
      { q: 2, r: 1 },
      0,
    )
    const s = board('threat-dice', { round: 1, map })
    const calm = Array.from({ length: 50 }, (_, rng) => ({ ...s, rng }))
      .filter((t) => threatDiceDay(t)[0].faces?.[0] === 'calm')
      .at(0)
    expect(calm).toBeDefined()
    expect(threatDiceDay(calm ?? s)[0]).toMatchObject({ grunts: 0, elites: 0, extraElites: 0 })
    expect(spawnAtNodes(calm ?? s)[0].enemies).toEqual([])
  })

  /** The first of 200 RNG seeds whose round 4 threat dice (2 dice) roll `faces`. */
  const rolling = (s: GameState, faces: readonly string[]): GameState => {
    const hit = Array.from({ length: 200 }, (_, rng) => ({ ...s, rng })).find(
      (t) => JSON.stringify(threatDiceDay(t)[0].faces) === JSON.stringify(faces),
    )
    expect(hit).toBeDefined()
    return hit ?? s
  }

  it('7.3 threat dice: 2 Raids give a grunt node 2 grunts and an elite node 1 elite', () => {
    const map = placeTile(
      placeTile(EMPTY_MAP, tile('broken-village'), BASE_HEX, 0),
      tile('ash-waste'),
      { q: 2, r: 1 },
      0,
    )
    const s = rolling(board('threat-dice', { round: 4, map }), ['raid', 'raid'])
    const [after] = spawnAtNodes(s)
    const kinds = after.enemies.map((e) => e.kind)
    expect(kinds.filter((k) => k === 'grunt')).toHaveLength(2)
    expect(kinds.filter((k) => k === 'elite')).toHaveLength(1)
  })

  it('7.3 threat dice: 1 Boon gives a Respite; 2 Boons give a Respite and a Harvest', () => {
    const s = board('threat-dice', { round: 4, spentNodes: [{ q: 3, r: 1 }] })
    expect(threatDiceDay(rolling(s, ['boon', 'calm']))[0].boons).toEqual(['respite'])
    const twice = rolling(s, ['boon', 'boon'])
    expect(threatDiceDay(twice)[0].boons).toEqual(['respite', 'harvest'])
    expect(spawnAtNodes(twice)[0].spentNodes).toEqual([])
  })

  it('7.3 threat dice: an Elite face spawns at the active node nearest the base, not a waiting one', () => {
    // Ash Waste touches the base but was revealed this round, so with newTileDelay 1 it waits;
    // Stony Fields, 2 tiles out, is the only active node.
    const map = placeTile(
      placeTile(
        placeTile(EMPTY_MAP, tile('broken-village'), BASE_HEX, 0),
        tile('stony-fields'),
        { q: 4, r: 2 },
        0,
      ),
      tile('ash-waste'),
      { q: 2, r: 1 },
      4,
    )
    const base = board('threat-dice', { round: 4, map })
    const delayed = {
      ...base,
      config: { ...base.config, spawn: { ...base.config.spawn, newTileDelay: 1 } },
    }
    const s = rolling(delayed, ['elite', 'calm'])
    const [after] = spawnAtNodes(s)
    expect(after.enemies.map((e) => [e.kind, after.map.hexes[hexKey(e.hex)]?.tile])).toEqual([
      ['elite', 'stony-fields'],
    ])
  })

  it('7.3 the calendar ramp replaces spawn.rampEvery; off keeps it', () => {
    const ramp = (system: Parameters<typeof withCalendar>[0]) => {
      const cfg = withCalendar(system)
      return spawnCount({
        ...createGame({ ...cfg, spawn: { ...cfg.spawn, rampEvery: 1 } }, 1),
        round: 5,
      })
    }
    expect(ramp('off')).toBe(5)
    expect(ramp('sundial')).toBe(1)
  })
})

describe('nodeNearestBase', () => {
  it('7.3, 9.8 extra elites come at the node nearest the Base tile; ties keep map order', () => {
    const s = board('sundial')
    const east = { id: 'east', hex: { q: 3, r: 0 } }
    const west = { id: 'west', hex: { q: -3, r: 0 } }
    const south = { id: 'south', hex: { q: 0, r: 2 } }
    expect(nodeNearestBase(s, [east, west, south])).toBe(south)
    expect(nodeNearestBase(s, [east, west])).toBe(east)
    expect(nodeNearestBase(s, [west, east])).toBe(west)
    expect(nodeNearestBase(s, [])).toBeUndefined()
  })

  it('7.3 with no Base tile on the map the first node in map order is the nearest', () => {
    const s = board('sundial', { map: EMPTY_MAP })
    const far = { id: 'far', hex: { q: 5, r: 0 } }
    const near = { id: 'near', hex: { q: 1, r: 0 } }
    expect(nodeNearestBase(s, [far, near])).toBe(far)
  })
})
