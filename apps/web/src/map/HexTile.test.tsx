import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { HexTile } from './HexTile.tsx'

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
})
