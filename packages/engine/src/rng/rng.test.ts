import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { nextFloat, nextInt, seedRng, shuffle } from './rng.ts'

describe('rng', () => {
  it('the same seed gives the same sequence', () => {
    const a = nextFloat(seedRng(42))
    const b = nextFloat(seedRng(42))
    expect(a).toEqual(b)
  })

  it('a seed outside the uint32 range becomes a uint32 state', () => {
    expect(seedRng(-1)).toBe(4294967295)
    expect(seedRng(2 ** 32 + 5)).toBe(5)
    expect(seedRng(42)).toBe(42)
  })

  it('floats are in [0, 1) and ints in [0, n)', () => {
    fc.assert(
      fc.property(fc.integer(), fc.integer({ min: 1, max: 100 }), (seed, n) => {
        const [f] = nextFloat(seedRng(seed))
        const [i] = nextInt(seedRng(seed), n)
        return f >= 0 && f < 1 && i >= 0 && i < n && Number.isInteger(i)
      }),
    )
  })

  it('a float is a 32-bit output over 2^32, so it never reaches 1', () => {
    expect(nextFloat(seedRng(0))).toEqual([1144304738 / 4294967296, 1831565813])
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        const [f] = nextFloat(seedRng(seed))
        const k = f * 4294967296
        return Number.isInteger(k) && k >= 0 && k <= 4294967295
      }),
    )
  })

  it('shuffle keeps every item and does not change its input', () => {
    fc.assert(
      fc.property(fc.integer(), fc.array(fc.integer(), { maxLength: 30 }), (seed, items) => {
        const copy = [...items]
        const [out] = shuffle(seedRng(seed), items)
        return (
          JSON.stringify(items) === JSON.stringify(copy) &&
          JSON.stringify([...out].sort()) === JSON.stringify([...items].sort())
        )
      }),
    )
  })
})
