import { defaultContent } from '@survival/content'
import { createGame, type GameState } from '@survival/engine'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { hexPolygonPoints, hexToPixel } from '../map/geometry.ts'
import tileStyles from '../tiles/TileView.module.css'
import { MapView } from './MapView.tsx'

afterEach(cleanup)

/** A solo run with one more tile's worth of hexes: a gathering node and a spawn node beside it. */
function twoTiles(): GameState {
  const game = createGame(defaultContent.config, 1)
  return {
    ...game,
    map: {
      ...game.map,
      tiles: [...game.map.tiles, { ...game.map.tiles[0]!, id: 'extra' }],
      hexes: {
        ...game.map.hexes,
        '6,0': { terrain: 'forest', site: 'gathering-node', tile: 'extra' },
        '6,1': { terrain: 'plains', site: 'spawn-node', tile: 'extra' },
      },
    },
  } as GameState
}

/** The text drawn on one hex of the rendered map, or null when the hex is not drawn. */
function hexText(key: string): string | null {
  const g = screen.getByTestId('map').querySelector(`[data-hex="${key}"]`)
  return g ? (g.textContent ?? '') : null
}

describe('debug map view', () => {
  it('draws one hex polygon per map hex', () => {
    const state = twoTiles()
    render(<MapView state={state} />)
    const map = screen.getByTestId('map')
    const count = Object.keys(state.map.hexes).length
    expect(map.querySelectorAll('g[data-hex]')).toHaveLength(count)
    expect(map.querySelectorAll('polygon')).toHaveLength(count)
  })

  it('says "2 tiles" in its label once a second tile is placed', () => {
    render(<MapView state={twoTiles()} />)
    const label = screen.getByRole('img').getAttribute('aria-label') ?? ''
    expect(label).toMatch(/^Map: 2 tiles\./)
    expect(label).toContain(
      'B base, g gathering node, x spent gathering node, s spawn node, E elite spawn node, P player',
    )
  })

  it('marks the base "B", a gathering node "g" and a spawn node "s"', () => {
    const state = twoTiles()
    render(<MapView state={state} />)
    const base = Object.entries(state.map.hexes).find(([, h]) => h.site === 'base')?.[0] ?? ''
    expect(base).not.toBe('')
    expect(hexText(base)).toContain('B')
    expect(hexText('6,0')).toBe('g')
    expect(hexText('6,1')).toBe('s')
  })

  it('says "1 tile" in its label on the setup map', () => {
    const game = createGame(defaultContent.config, 1)
    expect(game.map.tiles).toHaveLength(1)
    render(<MapView state={game} />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(/^Map: 1 tile\./)
  })

  it('marks an elite spawn node "E"', () => {
    const game = twoTiles()
    const hexes = {
      ...game.map.hexes,
      '6,1': { ...game.map.hexes['6,1']!, site: 'elite-spawn-node' },
    }
    render(<MapView state={{ ...game, map: { ...game.map, hexes } } as GameState} />)
    expect(hexText('6,1')).toBe('E')
  })

  it('marks a spent gathering node "x", not "g"', () => {
    const game = twoTiles()
    render(<MapView state={{ ...game, spentNodes: [{ q: 6, r: 0 }] }} />)
    expect(hexText('6,0')).toBe('x')
    expect(hexText('6,1')).toBe('s')
  })

  it('stacks the player, enemies and defenses on a shared hex, in that order', () => {
    const game = twoTiles()
    const crowded: GameState = {
      ...game,
      players: game.players.map((p) => ({ ...p, hex: { q: 6, r: 0 } })),
      enemies: [{ id: 'e3', kind: 'grunt', health: 2, hex: { q: 6, r: 0 } }],
      defenses: [{ id: 'd1', kind: 'tower', hex: { q: 6, r: 0 }, health: 3, builder: 'p1' }],
    }
    render(<MapView state={crowded} />)
    expect(hexText('6,0')).toBe('gP e3 d1')
  })

  it('draws no figure text on an empty hex', () => {
    const game = twoTiles()
    render(<MapView state={{ ...game, enemies: [], defenses: [] }} />)
    const g = screen.getByTestId('map').querySelector('[data-hex="6,1"]')
    expect(g?.querySelectorAll('text')).toHaveLength(1)
  })

  it("gives each hex polygon the hex class and its own terrain's class", () => {
    const state = twoTiles()
    render(<MapView state={state} />)
    const map = screen.getByTestId('map')
    for (const [key, terrain] of [
      ['6,0', 'forest'],
      ['6,1', 'plains'],
    ] as const) {
      const polygon = map.querySelector(`[data-hex="${key}"] polygon`)
      expect(polygon?.getAttribute('class')).toBe(`${tileStyles.hex} ${tileStyles[terrain]}`)
    }
    expect(tileStyles.forest).not.toBe(tileStyles.plains)
  })

  it('draws each hex at its own axial position, q across and r down', () => {
    render(<MapView state={twoTiles()} />)
    const map = screen.getByTestId('map')
    for (const [key, hex] of [
      ['6,0', { q: 6, r: 0 }],
      ['6,1', { q: 6, r: 1 }],
    ] as const) {
      expect(map.querySelector(`[data-hex="${key}"] polygon`)?.getAttribute('points')).toBe(
        hexPolygonPoints(hexToPixel(hex, 18), 18),
      )
    }
  })

  it('frames every hex center with a pad of 1.2 hex sizes on each side', () => {
    const state = twoTiles()
    render(<MapView state={state} />)
    const centers = Object.keys(state.map.hexes).map((key) => {
      const [q = 0, r = 0] = key.split(',').map(Number)
      return hexToPixel({ q, r }, 18)
    })
    const xs = centers.map((c) => c.x)
    const ys = centers.map((c) => c.y)
    const [minX, minY, width, height] = (screen.getByTestId('map').getAttribute('viewBox') ?? '')
      .split(' ')
      .map(Number)
    const pad = 18 * 1.2
    expect(minX).toBeCloseTo(Math.min(...xs) - pad)
    expect(minY).toBeCloseTo(Math.min(...ys) - pad)
    expect(minX! + width!).toBeCloseTo(Math.max(...xs) + pad)
    expect(minY! + height!).toBeCloseTo(Math.max(...ys) + pad)
  })
})
