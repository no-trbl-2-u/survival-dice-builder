import { hexKey, tileHexes } from '@survival/engine'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { hexPolygonPoints, hexToPixel } from './geometry.ts'
import { HexTile } from './HexTile.tsx'
import styles from './HexTile.module.css'

describe('HexTile', () => {
  it('3.1 renders exactly 7 hex polygons', () => {
    const { container } = render(<HexTile center={{ q: 0, r: 0 }} />)
    expect(container.querySelectorAll('polygon[data-hex]')).toHaveLength(7)
  })

  it('is decorative: hidden from assistive tech, with no image role or name', () => {
    const { container } = render(<HexTile center={{ q: 0, r: 0 }} />)
    const svg = container.querySelector('svg')
    expect(svg?.getAttribute('aria-hidden')).toBe('true')
    expect(svg?.getAttribute('focusable')).toBe('false')
    expect(svg?.hasAttribute('role')).toBe(false)
    expect(svg?.hasAttribute('aria-label')).toBe(false)
  })

  it('frames the tile 2.6 hex sizes (size 40) around its center', () => {
    const { container } = render(<HexTile center={{ q: 0, r: 0 }} />)
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe('-104 -104 208 208')
    expect(container.querySelector('svg')?.getAttribute('class')).toBe(styles.tile)
  })

  it('centers the frame on a tile away from the origin', () => {
    const center = { q: 2, r: -1 }
    const { container } = render(<HexTile center={center} />)
    const px = hexToPixel(center, 40)
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe(
      `${px.x - 104} ${px.y - 104} 208 208`,
    )
  })

  it('draws each hex at its own place, the center hex in the center class', () => {
    const center = { q: 2, r: -1 }
    const { container } = render(<HexTile center={center} />)
    const polygons = [...container.querySelectorAll('polygon')]
    const hexes = tileHexes(center)
    expect(polygons).toHaveLength(hexes.length)
    polygons.forEach((p, i) => {
      const hex = hexes[i]!
      expect(p.getAttribute('data-hex')).toBe(hexKey(hex))
      expect(p.getAttribute('class')).toBe(i === 0 ? styles.centerHex : styles.hex)
      expect(p.getAttribute('points')).toBe(hexPolygonPoints(hexToPixel(hex, 40), 40))
    })
    expect(polygons[0]?.getAttribute('data-hex')).toBe(hexKey(center))
  })
})
