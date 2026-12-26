import { describe, expect, it } from 'vitest'
import { defaultContent } from '../content.ts'
import { TileDefSchema, TilesFileSchema, type TileDef } from './tiles.ts'

function issues(tile: unknown): string[] {
  const r = TileDefSchema.safeParse(tile)
  return r.success ? [] : r.error.issues.map((i) => i.message)
}

function paths(tile: unknown): Record<string, PropertyKey[]> {
  const r = TileDefSchema.safeParse(tile)
  return r.success ? {} : Object.fromEntries(r.error.issues.map((i) => [i.message, i.path]))
}

const tileOf = (id: string): TileDef =>
  structuredClone(defaultContent.tiles.find((t) => t.id === id)!)

const meadow = (): TileDef =>
  structuredClone(defaultContent.tiles.find((t) => t.id === 'meadowlands')!)

describe('tile constraints (Table 1, spec 1)', () => {
  it('every proposed tile passes', () => {
    for (const tile of defaultContent.tiles) expect(issues(tile)).toEqual([])
  })

  it('3.1 a tile must have 7 hexes', () => {
    const t = meadow()
    t.hexes.pop()
    expect(issues(t)).toContain('a tile has exactly 7 hexes (1 center + 6 outer)')
  })

  it('the center hex cannot be a lake or mountain', () => {
    const t = meadow()
    t.hexes[0] = { terrain: 'lake', site: null }
    expect(issues(t)).toContain('the center hex cannot be lake or mountain')
  })

  it('at most 1 lake or mountain per tile', () => {
    const t = meadow()
    t.hexes[2] = { terrain: 'mountain', site: null }
    expect(issues(t)).toContain('at most 1 lake or mountain per tile (found 2)')
  })

  it('3.4 no site on an impassable hex', () => {
    const t = meadow()
    t.hexes[5] = { terrain: 'lake', site: 'gathering-node' }
    expect(issues(t)).toContain('a site (gathering-node) cannot be on lake')
  })

  it('Table 1: a countryside tile has exactly 1 spawn node', () => {
    const t = meadow()
    t.hexes = t.hexes.map((h) => (h.site === 'spawn-node' ? { ...h, site: null } : h))
    expect(issues(t)).toContain('a countryside tile needs 1 spawn-node (found 0)')
  })

  it('Table 1: a core tile has the elite spawn node on its center hex', () => {
    const core = structuredClone(defaultContent.tiles.find((t) => t.kind === 'core')!)
    const centerSite = core.hexes[0]!.site
    core.hexes[0] = { ...core.hexes[0]!, site: null }
    core.hexes[6] = { ...core.hexes[6]!, site: centerSite }
    expect(issues(core)).toContain('a core tile has its elite-spawn-node on the center hex')
  })

  it('3.6, core loop v2: the base tile is the base centre and 6 plain hexes, no nodes', () => {
    const base = defaultContent.tiles.find((t) => t.kind === 'base')!
    expect(base.hexes[0]!.site).toBe('base')
    expect(base.hexes.slice(1).every((h) => h.site === null && h.terrain === 'plains')).toBe(true)
  })
})

describe('tile constraint edges (Table 1, spec 1)', () => {
  it('a hex with no site parses to site null', () => {
    const t = meadow()
    const raw = { ...t, hexes: t.hexes.map((h, i) => (i === 2 ? { terrain: h.terrain } : h)) }
    const r = TileDefSchema.safeParse(raw)
    expect(r.success).toBe(true)
    expect(r.data!.hexes[2]!.site).toBeNull()
  })

  it('3.1 a tile with 8 hexes is refused', () => {
    const t = meadow()
    t.hexes.push({ terrain: 'plains', site: null })
    expect(issues(t)).toContain('a tile has exactly 7 hexes (1 center + 6 outer)')
  })

  it('a tile needs a name', () => {
    expect(issues({ ...meadow(), name: '' })).not.toEqual([])
  })

  it('Table 1: a countryside tile has at most 2 gathering nodes', () => {
    const t = meadow()
    t.hexes[2] = { terrain: 'plains', site: 'gathering-node' }
    expect(issues(t)).toEqual(['a countryside tile needs 1-2 gathering-node (found 3)'])
  })

  it('Table 1: a countryside tile has no elite spawn node', () => {
    const t = meadow()
    t.hexes[2] = { terrain: 'plains', site: 'elite-spawn-node' }
    expect(issues(t)).toEqual(['a countryside tile needs 0 elite-spawn-node (found 1)'])
  })

  it('Table 1: a core tile has exactly 1 gathering node', () => {
    const t = tileOf('ash-waste')
    t.hexes[2] = { terrain: 'plains', site: 'gathering-node' }
    expect(issues(t)).toEqual(['a core tile needs 1 gathering-node (found 2)'])
  })

  it('core loop v2: the base tile needs its base site', () => {
    const t = tileOf('broken-village')
    t.hexes[0] = { terrain: 'plains', site: null }
    expect(issues(t)).toContain('a base tile needs 1 base (found 0)')
  })

  it('core loop v2: the base tile has no gathering node', () => {
    const t = tileOf('broken-village')
    t.hexes[1] = { terrain: 'plains', site: 'gathering-node' }
    expect(issues(t)).toEqual(['a base tile needs 0 gathering-node (found 1)'])
  })

  it('each issue points at the hex or field it is about', () => {
    const site = meadow()
    site.hexes[5] = { terrain: 'lake', site: 'gathering-node' }
    expect(paths(site)['a site (gathering-node) cannot be on lake']).toEqual(['hexes', 5, 'site'])

    const center = meadow()
    center.hexes[0] = { terrain: 'lake', site: null }
    expect(paths(center)['the center hex cannot be lake or mountain']).toEqual([
      'hexes',
      0,
      'terrain',
    ])

    const two = meadow()
    two.hexes[2] = { terrain: 'mountain', site: null }
    expect(paths(two)['at most 1 lake or mountain per tile (found 2)']).toEqual(['hexes'])

    const core = tileOf('ash-waste')
    core.hexes[6] = { ...core.hexes[6]!, site: 'elite-spawn-node' }
    core.hexes[0] = { ...core.hexes[0]!, site: null }
    expect(paths(core)['a core tile has its elite-spawn-node on the center hex']).toEqual([
      'hexes',
      0,
      'site',
    ])

    const count = meadow()
    count.hexes[2] = { terrain: 'plains', site: 'gathering-node' }
    expect(paths(count)['a countryside tile needs 1-2 gathering-node (found 3)']).toEqual(['hexes'])
  })

  it('the tiles file needs at least 1 tile', () => {
    expect(TilesFileSchema.safeParse({ tiles: [] }).success).toBe(false)
    expect(TilesFileSchema.safeParse({ tiles: defaultContent.tiles }).success).toBe(true)
  })
})
