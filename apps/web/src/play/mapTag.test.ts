import { describe, expect, it } from 'vitest'
import { placeTag } from './mapTag.ts'

const frame = { x: -200, y: -200, w: 400, h: 400 }
const at = { x: 0, y: 0, r: 16 }
const size = { w: 80, h: 30 }

describe('placeTag', () => {
  it('puts the tag right of the token when nothing is there', () => {
    expect(placeTag(at, size, frame, [])).toEqual({ side: 'right', x: 20, y: -15 })
  })

  it('moves the tag left when a figure stands to the right', () => {
    const you = { x: 50, y: 5, r: 9 }
    expect(placeTag(at, size, frame, [you]).side).toBe('left')
  })

  it('moves the tag left when the right side leaves the frame', () => {
    expect(placeTag({ ...at, x: 150 }, size, frame, []).side).toBe('left')
  })

  it('goes above when tokens stand on both sides', () => {
    const left = { x: -50, y: 0, r: 16 }
    const right = { x: 50, y: 0, r: 16 }
    expect(placeTag(at, size, frame, [left, right])).toEqual({ side: 'above', x: -40, y: -50 })
  })

  it('keeps the tag in the frame even if it must cover a token', () => {
    const corner = { x: 180, y: -180, r: 16 }
    const beside = { x: 120, y: -180, r: 16 }
    expect(placeTag(corner, size, frame, [beside]).side).toBe('left')
  })

  it('goes below when the right, left and above sides are all taken', () => {
    const left = { x: -50, y: 0, r: 16 }
    const right = { x: 50, y: 0, r: 16 }
    const above = { x: 0, y: -35, r: 10 }
    expect(placeTag(at, size, frame, [left, right, above])).toEqual({
      side: 'below',
      x: -40,
      y: 28,
    })
  })

  it('places the left tag flush with the token, centred on it', () => {
    const you = { x: 50, y: 5, r: 9 }
    expect(placeTag(at, size, frame, [you])).toEqual({ side: 'left', x: -100, y: -15 })
  })

  it('picks the side covering the fewest tokens, the earlier side on a tie', () => {
    const tokens = [
      { x: 50, y: -10, r: 5 },
      { x: 50, y: 10, r: 5 },
      { x: -50, y: 0, r: 5 },
      { x: 0, y: -35, r: 5 },
      { x: 0, y: 40, r: 5 },
    ]
    expect(placeTag(at, size, frame, tokens)).toEqual({ side: 'left', x: -100, y: -15 })
  })

  it('does not count a token that only touches the tag', () => {
    const touching = { x: 110, y: 0, r: 10 }
    expect(placeTag(at, size, frame, [touching]).side).toBe('right')
  })

  it('keeps a tag that meets the frame edge exactly', () => {
    expect(placeTag({ ...at, x: 100 }, size, frame, []).side).toBe('right')
    const blocker = { x: -50, y: 0, r: 16 }
    expect(placeTag({ ...at, x: -100 }, size, frame, [blocker]).side).toBe('left')
    expect(placeTag({ ...at, y: 170 }, { w: 80, h: 60 }, frame, []).side).toBe('right')
    expect(placeTag({ ...at, y: -170 }, { w: 80, h: 60 }, frame, []).side).toBe('right')
  })
})
