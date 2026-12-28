import { defaultContent } from '@survival/content'
import { hexKey, hexNeighbors, legalActions, type GameState } from '@survival/engine'
import { describe, expect, it } from 'vitest'
import {
  atTarget,
  DEV_ELITE,
  engagedWithElite,
  engagedWithEnemies,
  forceEliteEngagement,
  forceEngagement,
  withElite,
} from './devEngage.ts'
import { newRun } from './run.ts'

/**
 * A started run with the current player's 6 neighbours set by hand: a lake, a mountain, an
 * enemy, a defense, another player, and the given last hex (plains, or off the map).
 */
function ringed(last: 'plains' | 'off-map'): { state: GameState; free: string } {
  const state = newRun(defaultContent.config, 5).state
  const player = state.players[state.current]!
  const ring = hexNeighbors(player.hex)
  const [lake, mountain, enemyHex, defenseHex, playerHex, free] = ring
  const hexes = { ...state.map.hexes }
  const land = { terrain: 'plains' as const, site: null, tile: 't' }
  for (const h of ring) hexes[hexKey(h)] = land
  hexes[hexKey(lake!)] = { ...land, terrain: 'lake' }
  hexes[hexKey(mountain!)] = { ...land, terrain: 'mountain' }
  return {
    state: {
      ...state,
      map: {
        ...state.map,
        hexes:
          last === 'off-map'
            ? Object.fromEntries(Object.entries(hexes).filter(([k]) => k !== hexKey(free!)))
            : hexes,
      },
      enemies: [{ id: 'g1', kind: 'grunt', health: 1, hex: enemyHex! }],
      defenses: [{ id: 'd1', kind: 'barricade', hex: defenseHex!, health: 1, builder: player.id }],
      players: [...state.players, { ...player, id: 'other', hex: playerHex! }],
    },
    free: hexKey(free!),
  }
}

describe('dev tools (kept for testing, designer 2026-10-09)', () => {
  it('Force elite engagement: an engagement with at least 1 elite die', () => {
    const run = forceEliteEngagement(newRun(defaultContent.config, 5))
    expect(run).not.toBeNull()
    expect(engagedWithElite(run!.state)).toBe(true)
    const dice = run!.state.exchange?.engage?.enemyDice ?? []
    expect(
      dice.some((d) => run!.state.enemies.find((e) => e.id === d.enemy)?.kind === 'elite'),
    ).toBe(true)
  })

  it('Force elite engagement places the dev elite when no elite engagement comes (seed 15)', () => {
    const run = forceEliteEngagement(newRun(defaultContent.config, 15))
    expect(run).not.toBeNull()
    expect(engagedWithElite(run!.state)).toBe(true)
    expect(run!.state.exchange?.engage?.enemyDice.some((d) => d.enemy === DEV_ELITE)).toBe(true)
  })

  it('engagedWithElite is false outside an engagement', () => {
    expect(engagedWithElite(newRun(defaultContent.config, 5).state)).toBe(false)
  })

  it('Force engagement returns a run already in one as it is', () => {
    const run = forceEngagement(newRun(defaultContent.config, 5))
    expect(run).not.toBeNull()
    expect(forceEngagement(run!)).toBe(run)
  })

  it('places the dev elite at full health on the one free land hex next to the player', () => {
    const { state, free } = ringed('plains')
    const placed = withElite(state)
    const elite = defaultContent.enemies.enemies.find((d) => d.id === 'elite')!
    expect(placed?.enemies.at(-1)).toEqual({
      id: DEV_ELITE,
      kind: 'elite',
      health: elite.health,
      hex: expect.anything(),
    })
    expect(hexKey(placed!.enemies.at(-1)!.hex)).toBe(free)
    expect(placed!.enemies.slice(0, -1)).toEqual(state.enemies)
  })

  it('places no dev elite when every hex next to the player is water, rock, taken or off the map', () => {
    expect(withElite(ringed('off-map').state)).toBeNull()
  })

  describe('edges that survive mutation', () => {
    it('engagedWithEnemies is false outside an engagement and true once enemies roll back', () => {
      const run = newRun(defaultContent.config, 5)
      expect(engagedWithEnemies(run.state)).toBe(false)
      const engaged = forceEngagement(run)
      expect(engaged).not.toBe(run)
      expect(engagedWithEnemies(engaged!.state)).toBe(true)
    })

    it('atTarget waits for a fired Skill that names its enemy', () => {
      const run = newRun(defaultContent.config, 5)
      expect(atTarget(run.state)).toBe(false)
      expect(atTarget(forceEngagement(run)!.state)).toBe(false)
      const at = forceEngagement(run, atTarget)
      expect(at).not.toBeNull()
      expect(
        legalActions(at!.state).some((a) => a.type === 'resolveSkill' && a.enemy !== undefined),
      ).toBe(true)
    })

    it('Force elite engagement takes an elite that comes in play before placing one (seed 5)', () => {
      const run = forceEliteEngagement(newRun(defaultContent.config, 5))
      expect(run!.state.enemies.some((e) => e.id === DEV_ELITE)).toBe(false)
    })
  })
})
