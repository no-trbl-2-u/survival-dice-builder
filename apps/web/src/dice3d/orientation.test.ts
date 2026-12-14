import { DIE_FACES } from '@survival/engine'
import { Euler, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { faceLayout, poseAt, throwFor, TOP } from './orientation.ts'

/** The world direction of a box side's normal after a pose's rotation. */
const NORMALS = [
  new Vector3(1, 0, 0),
  new Vector3(-1, 0, 0),
  new Vector3(0, 1, 0),
  new Vector3(0, -1, 0),
  new Vector3(0, 0, 1),
  new Vector3(0, 0, -1),
]
const sideUp = (x: number, y: number, z: number) => {
  const e = new Euler(x, y, z)
  const ups = NORMALS.map((n) => n.clone().applyEuler(e).y)
  return ups.indexOf(Math.max(...ups))
}

describe('3D die orientation', () => {
  it('puts the rolled face on top and keeps all 6 faces', () => {
    for (const face of DIE_FACES) {
      const layout = faceLayout(face)
      expect(layout[TOP]).toBe(face)
      expect([...layout].sort()).toEqual([...DIE_FACES].sort())
    }
  })

  it('every throw comes to rest with the top side up, on the table', () => {
    for (let die = 0; die < 8; die++) {
      for (let roll = 1; roll <= 4; roll++) {
        const th = throwFor(die, roll)
        const end = poseAt(1, th)
        expect(sideUp(end.x, end.y, end.z)).toBe(TOP)
        expect(end.height).toBeCloseTo(0)
        expect(poseAt(0, th).height).toBeCloseTo(th.drop)
      }
    }
  })

  it('the rolled face is the one facing up at rest', () => {
    for (const face of DIE_FACES) {
      const end = poseAt(1, throwFor(2, 1))
      expect(faceLayout(face)[sideUp(end.x, end.y, end.z)]).toBe(face)
    }
  })

  it('a frame past the end or before the start holds the rest or start pose', () => {
    // The last animation frame always lands after the throw's length (t > 1), and a frame's
    // timestamp can precede the throw's start (t < 0).
    const th = throwFor(3, 2)
    for (const late of [1.02, 1.5, 4]) expect(poseAt(late, th)).toEqual(poseAt(1, th))
    for (const early of [-0.01, -1]) expect(poseAt(early, th)).toEqual(poseAt(0, th))
  })

  it('the die falls to the table at 0.55, then bounces twice and settles', () => {
    const th = throwFor(1, 1)
    expect(poseAt(0.275, th).height).toBeCloseTo(0.75 * th.drop)
    expect(poseAt(0.55, th).height).toBeCloseTo(0)
    expect(poseAt(0.675, th).height).toBeCloseTo(0.18)
    expect(poseAt(0.8, th).height).toBeCloseTo(0)
    expect(poseAt(0.875, th).height).toBeCloseTo(0.06)
    expect(poseAt(0.95, th).height).toBeCloseTo(0)
    for (let i = 0; i <= 100; i++) {
      const h = poseAt(i / 100, th).height
      expect(h).toBeGreaterThanOrEqual(-1e-9)
      expect(h).toBeLessThanOrEqual(th.drop)
    }
  })

  it('the die starts a whole number of turns about X and Z plus a half turn about Y, easing out', () => {
    for (let die = 0; die < 8; die++) {
      const th = throwFor(die, 1)
      expect(th.turnsX).toBeGreaterThanOrEqual(1)
      expect(th.turnsZ).toBeGreaterThanOrEqual(1)
      const start = poseAt(0, th)
      expect(start.x).toBeCloseTo(th.turnsX * 2 * Math.PI)
      expect(start.y).toBeCloseTo(th.yaw + Math.PI)
      expect(start.z).toBeCloseTo(th.turnsZ * 2 * Math.PI)
      // Cubic ease-out: half way through, 1/8 of the spin is left.
      expect(poseAt(0.5, th).x).toBeCloseTo(0.125 * th.turnsX * 2 * Math.PI)
    }
  })

  it('the dice of one roll each get their own throw', () => {
    for (let roll = 1; roll <= 4; roll++) {
      const yaws = Array.from({ length: 8 }, (_, die) => throwFor(die, roll).yaw)
      expect(new Set(yaws).size).toBe(8)
    }
    expect(throwFor(0, 1)).not.toEqual(throwFor(0, 2))
  })
})
