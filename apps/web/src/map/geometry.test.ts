import { AXIAL_DIRECTIONS } from '@survival/engine'
import { describe, expect, it } from 'vitest'
import { hexPolygonPoints, hexToPixel } from './geometry.ts'

describe('geometry', () => {
  it('the origin hex is centered at 0,0', () => {
    expect(hexToPixel({ q: 0, r: 0 }, 10)).toEqual({ x: 0, y: 0 })
  })

  it('places flat-top hexes: 1.5 sizes across per column, root 3 sizes down per row', () => {
    const east = hexToPixel({ q: 1, r: 0 }, 10)
    expect(east.x).toBeCloseTo(15)
    expect(east.y).toBeCloseTo(5 * Math.sqrt(3))
    const south = hexToPixel({ q: 0, r: 1 }, 10)
    expect(south.x).toBeCloseTo(0)
    expect(south.y).toBeCloseTo(10 * Math.sqrt(3))
  })

  it('puts every neighbour center the same distance away, so the tiles meet edge to edge', () => {
    const center = hexToPixel({ q: 2, r: -1 }, 10)
    for (const d of AXIAL_DIRECTIONS) {
      const n = hexToPixel({ q: 2 + d.q, r: -1 + d.r }, 10)
      expect(Math.hypot(n.x - center.x, n.y - center.y)).toBeCloseTo(10 * Math.sqrt(3))
    }
  })

  it('a flat-top hex polygon has 6 corners', () => {
    expect(hexPolygonPoints({ x: 0, y: 0 }, 10).split(' ')).toHaveLength(6)
  })

  it('draws the corners flat-top, from the east corner, around the given center', () => {
    expect(hexPolygonPoints({ x: 100, y: 50 }, 10)).toBe(
      '110.00,50.00 105.00,58.66 95.00,58.66 90.00,50.00 95.00,41.34 105.00,41.34',
    )
  })
})
