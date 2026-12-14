import { defaultContent } from '@survival/content'
import { AXIAL_DIRECTIONS, createGame, type GameState } from '@survival/engine'
import { describe, expect, it } from 'vitest'
import {
  baseHex,
  bearing,
  defenseName,
  hexContents,
  hexName,
  hexTitle,
  placeName,
  spawnsFrom,
  stepsAway,
} from './places.ts'

describe('places', () => {
  it('gives each neighbour its screen direction, and "here" for the same hex', () => {
    const origin = { q: 0, r: 0 }
    const words = AXIAL_DIRECTIONS.map((d) => bearing(origin, d))
    expect(new Set(words).size).toBe(6)
    expect(
      words.every((w) =>
        ['north', 'south', 'north-east', 'north-west', 'south-east', 'south-west'].includes(w),
      ),
    ).toBe(true)
    expect(bearing({ q: 0, r: 0 }, { q: 0, r: -1 })).toBe('north')
    expect(bearing({ q: 0, r: 0 }, { q: 0, r: 1 })).toBe('south')
    expect(bearing(origin, origin)).toBe('here')
  })

  it('counts steps with the direction', () => {
    expect(stepsAway({ q: 0, r: 0 }, { q: 0, r: -2 })).toBe('2 hexes north')
    expect(stepsAway({ q: 1, r: 1 }, { q: 1, r: 1 })).toBe('here')
  })

  it('names map hexes with their site, and open ground off the map', () => {
    const state = createGame(defaultContent.config, 1)
    const base = baseHex(state)
    expect(hexName(state, base)).toMatch(/, base$/)
    expect(hexName(state, { q: 40, r: 40 })).toBe('open ground')
  })

  it('places a hex by its name and its steps from the base center', () => {
    const state = createGame(defaultContent.config, 1)
    const base = baseHex(state)
    expect(placeName(state, base)).toBe(`${hexName(state, base)}, the base center`)
    const north = { q: base.q, r: base.r - 1 }
    expect(placeName(state, north)).toBe(`${hexName(state, north)}, 1 hex north of the base center`)
  })

  it('lists what stands on a hex', () => {
    const start = createGame(defaultContent.config, 1)
    const hex = baseHex(start)
    const state = {
      ...start,
      enemies: [{ id: 'e1', kind: 'grunt', hex, health: 1 }],
    }
    const max = start.content.enemies.enemies.find((e) => e.id === 'grunt')!.health
    expect(hexContents(state, hex)[0]).toBe(`grunt (1 of ${max} health)`)
    expect(hexTitle(state, hex)).toMatch(/, base: grunt \(/)
  })

  it('row 66 names a node of a waiting tile with the round it spawns from', () => {
    const start = createGame(defaultContent.config, 1)
    const node = { q: 5, r: 0 }
    const waiting = (delay: number) => ({
      ...start,
      config: { ...start.config, spawn: { ...start.config.spawn, newTileDelay: delay } },
      map: {
        tiles: [...start.map.tiles, { tile: 'test', center: node, revealedRound: 1 }],
        hexes: {
          ...start.map.hexes,
          '5,0': { terrain: 'plains' as const, site: 'spawn-node' as const, tile: 'test' },
        },
      },
    })
    expect(spawnsFrom(waiting(1), node)).toBe(2)
    expect(hexName(waiting(1), node)).toMatch(/\(spawns from round 2\)$/)
    expect(hexName(waiting(0), node)).not.toMatch(/spawns from/)
    expect(spawnsFrom(waiting(1), baseHex(start))).toBeNull()
  })
  it('names east and west hexes, which are no hex neighbours, and says "1 hex" for one step', () => {
    expect(bearing({ q: 0, r: 0 }, { q: 2, r: -1 })).toBe('east')
    expect(bearing({ q: 0, r: 0 }, { q: -2, r: 1 })).toBe('west')
    expect(stepsAway({ q: 0, r: 0 }, { q: 0, r: 1 })).toBe('1 hex south')
  })

  it('falls back to the map origin before a base exists', () => {
    const start = createGame(defaultContent.config, 1)
    const hexes = Object.fromEntries(
      Object.entries(start.map.hexes).filter(([, h]) => h.site !== 'base'),
    )
    expect(baseHex({ ...start, map: { ...start.map, hexes } })).toEqual({ q: 0, r: 0 })
  })

  it('marks a spent gathering node "(spent)"', () => {
    const start = createGame(defaultContent.config, 1)
    const node = { q: 5, r: 0 }
    const state: GameState = {
      ...start,
      map: {
        ...start.map,
        hexes: {
          ...start.map.hexes,
          '5,0': { terrain: 'forest', site: 'gathering-node', tile: 'test' },
        },
      },
    }
    expect(hexName(state, node)).toBe('Forest, gathering node')
    expect(hexName({ ...state, spentNodes: [node] }, node)).toBe('Forest, gathering node (spent)')
  })

  it('row 66 waits on elite spawn nodes too, and stops waiting on the round they spawn', () => {
    const start = createGame(defaultContent.config, 1)
    const node = { q: 5, r: 0 }
    const at = (
      round: number,
      tiles: GameState['map']['tiles'] = [
        ...start.map.tiles,
        { tile: 'test', center: node, revealedRound: 1 },
      ],
    ) => ({
      ...start,
      round,
      config: { ...start.config, spawn: { ...start.config.spawn, newTileDelay: 2 } },
      map: {
        tiles,
        hexes: {
          ...start.map.hexes,
          '5,0': { terrain: 'plains' as const, site: 'elite-spawn-node' as const, tile: 'test' },
        },
      },
    })
    expect(spawnsFrom(at(1), node)).toBe(3)
    expect(spawnsFrom(at(2), node)).toBe(3)
    expect(hexName(at(2), node)).toBe('Plains, elite spawn node (spawns from round 3)')
    expect(spawnsFrom(at(3), node)).toBeNull()
    expect(hexName(at(3), node)).toBe('Plains, elite spawn node')
    // A node whose tile is not on the map has no reveal round to wait from.
    expect(spawnsFrom(at(1, start.map.tiles), node)).toBeNull()
  })

  it('names no wait when the delay is off, even on a node revealed in a later round', () => {
    const start = createGame(defaultContent.config, 1)
    const node = { q: 5, r: 0 }
    const state = {
      ...start,
      round: 1,
      config: { ...start.config, spawn: { ...start.config.spawn, newTileDelay: 0 } },
      map: {
        tiles: [...start.map.tiles, { tile: 'test', center: node, revealedRound: 4 }],
        hexes: {
          ...start.map.hexes,
          '5,0': { terrain: 'plains' as const, site: 'spawn-node' as const, tile: 'test' },
        },
      },
    }
    expect(hexName(state, node)).toBe('Plains, spawn node')
  })

  it('lists defenses by name, then figures; solo is "your figure", unplaced figures are left out', () => {
    const solo = createGame(defaultContent.config, 1)
    const hex = baseHex(solo)
    const tower = { id: 'd1', kind: 'tower', hex, health: 3, builder: 'p1' }
    const withTower = {
      ...solo,
      unplaced: [],
      players: solo.players.map((p) => ({ ...p, hex })),
      defenses: [tower],
    }
    expect(hexContents(withTower, hex)).toEqual(['Tower (3 health)', 'your figure'])
    expect(hexTitle(withTower, hex)).toBe(`${hexName(solo, hex)}: Tower (3 health), your figure`)
    expect(hexContents({ ...withTower, unplaced: [solo.players[0]!.id] }, hex)).toEqual([
      'Tower (3 health)',
    ])

    const duo = createGame(defaultContent.config, 1, defaultContent, { players: 2 })
    const both = { ...duo, unplaced: [], players: duo.players.map((p) => ({ ...p, hex })) }
    expect(hexContents(both, hex)).toEqual(["Player 1's figure", "Player 2's figure"])
    expect(hexContents({ ...both, unplaced: [duo.players[0]!.id] }, hex)).toEqual([
      "Player 2's figure",
    ])
  })

  it('names a defense by its kind and place, and by its id once it is gone', () => {
    const start = createGame(defaultContent.config, 1)
    const base = baseHex(start)
    const north = { q: base.q, r: base.r - 2 }
    const state = {
      ...start,
      defenses: [{ id: 'd1', kind: 'tower', hex: north, health: 3, builder: 'p1' }],
    }
    expect(defenseName(state, 'd1')).toBe(`Tower on ${placeName(state, north)}`)
    expect(defenseName(state, 'd1')).toMatch(/2 hexes north of the base center$/)
    expect(defenseName(state, 'gone')).toBe('gone')
  })
})
