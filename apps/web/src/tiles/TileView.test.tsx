import { defaultContent, revealText } from '@survival/content'
import { tileHexes } from '@survival/engine'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { gameIcons, ICON_VIEWBOX, SITE_ICON } from '../icons/gameIcons.ts'
import { hexPolygonPoints, hexToPixel } from '../map/geometry.ts'
import { bearing } from '../map/places.ts'
import { TileSheet } from './TileSheet.tsx'
import {
  capitalize,
  HEX_LIST_ORDER,
  HEX_POSITION,
  hexLabel,
  SITE_LABEL,
  tileHexLabel,
  TileView,
} from './TileView.tsx'
import styles from './TileView.module.css'

describe('TileView', () => {
  it('3.1 draws 7 hexes with each terrain and site from the tile', () => {
    const tile = defaultContent.tiles.find((t) => t.kind === 'core')!
    const { container } = render(<TileView tile={tile} />)
    const hexes = container.querySelectorAll('[data-hex]')
    expect(hexes).toHaveLength(7)
    hexes.forEach((g, i) => {
      expect(g.getAttribute('data-terrain')).toBe(tile.hexes[i]!.terrain)
      expect(g.getAttribute('data-site')).toBe(tile.hexes[i]!.site ?? '')
    })
  })

  it('marks every site with an icon', () => {
    const tile = defaultContent.tiles.find((t) => t.kind === 'base')!
    const { container } = render(<TileView tile={tile} />)
    const sites = tile.hexes.filter((h) => h.site).length
    expect(container.querySelectorAll('g[transform] path').length).toBeGreaterThanOrEqual(sites)
  })

  it('gives each hex polygon the hex class and its own terrain class', () => {
    const tile = defaultContent.tiles.find((t) => new Set(t.hexes.map((h) => h.terrain)).size > 1)!
    const { container } = render(<TileView tile={tile} />)
    const polygons = container.querySelectorAll('[data-hex] polygon')
    expect(polygons).toHaveLength(7)
    polygons.forEach((polygon, i) => {
      const terrain = tile.hexes[i]!.terrain
      expect(polygon.getAttribute('class')).toBe(`${styles.hex} ${styles[terrain]}`)
    })
    expect(styles.forest).not.toBe(styles.plains)
  })

  it('draws hex i at tileHexes(origin)[i], 40 units across from center to corner', () => {
    const tile = defaultContent.tiles.find((t) => t.kind === 'core')!
    const { container } = render(<TileView tile={tile} />)
    const positions = tileHexes({ q: 0, r: 0 })
    const polygons = container.querySelectorAll('[data-hex] polygon')
    polygons.forEach((polygon, i) => {
      expect(polygon.getAttribute('points')).toBe(
        hexPolygonPoints(hexToPixel(positions[i]!, 40), 40),
      )
    })
  })

  it('frames the tile with 2.6 hex sizes on every side of its center', () => {
    const tile = defaultContent.tiles.find((t) => t.kind === 'core')!
    const { container } = render(<TileView tile={tile} />)
    expect(container.querySelector('svg')!.getAttribute('viewBox')).toBe('-104 -104 208 208')
  })

  it('centers each site icon on its hex, one hex size wide, drawn from that site icon', () => {
    const sites = ['gathering-node', 'spawn-node', 'elite-spawn-node'] as const
    for (const site of sites) {
      const tile = defaultContent.tiles.find((t) => t.hexes.some((h) => h.site === site))!
      const { container, unmount } = render(<TileView tile={tile} />)
      const positions = tileHexes({ q: 0, r: 0 })
      const i = tile.hexes.findIndex((h) => h.site === site)
      const center = hexToPixel(positions[i]!, 40)
      const icon = container.querySelector(`[data-hex="${i}"] > g`)!
      expect(icon.getAttribute('class')).toBe(styles.icon)
      expect(icon.getAttribute('transform')).toBe(
        `translate(${center.x - 20} ${center.y - 20}) scale(${40 / ICON_VIEWBOX})`,
      )
      const expected = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      expected.innerHTML = gameIcons[SITE_ICON[site]]!
      expect(icon.innerHTML).toBe(expected.innerHTML)
      expect(icon.innerHTML).not.toBe('')
      unmount()
    }
    expect(gameIcons[SITE_ICON['spawn-node']]).not.toBe(gameIcons[SITE_ICON.base])
  })

  it('names each drawing by its tile name and kind', () => {
    const tile = defaultContent.tiles.find((t) => t.kind === 'countryside')!
    const { container } = render(<TileView tile={tile} />)
    expect(container.querySelector('svg')!.getAttribute('aria-label')).toBe(
      `${tile.name}, Countryside tile`,
    )
  })
})

describe('TileSheet', () => {
  it('shows all 9 proposed tiles', () => {
    const { container } = render(<TileSheet />)
    expect(container.querySelectorAll('[data-tile]')).toHaveLength(9)
  })

  it('says /play builds its map from these tiles, counted per kind with the heading capitals', () => {
    const { container } = render(<TileSheet />)
    expect(container.querySelector('#tiles-intro')!.textContent).toMatch(
      /^The game on the Play page builds its map from these 9 tiles: 1 Base tile, 3 Countryside tiles and 5 Core tiles\. The Base tile starts in the center\. The Countryside tiles are drawn before the Core tiles\./,
    )
  })

  it('does not name any region after the lede', () => {
    const { container } = render(<TileSheet />)
    expect(container.querySelector('[aria-labelledby="tiles-intro"]')).toBeNull()
    expect(container.firstElementChild!.hasAttribute('aria-labelledby')).toBe(false)
  })

  it('links the Play page it names in the lede', () => {
    const { container } = render(<TileSheet />)
    const links = [...container.querySelectorAll('#tiles-intro a')]
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['the Play page', '/play'],
    ])
  })

  it('says a tile joins the map when a player steps off the edge, and what the step costs', () => {
    const { container } = render(<TileSheet />)
    const lede = container.querySelector('#tiles-intro')!.textContent
    expect(lede).toContain(
      `drawn before the Core tiles. ${revealText(defaultContent.config)} Under each tile`,
    )
    expect(lede).toContain(
      `new tile. The step costs ${defaultContent.config.tiles.revealMoveCost} movement.`,
    )
  })

  it('heads the two legends, then groups the tiles under an H2 per kind, each tile name an H3', () => {
    const { container } = render(<TileSheet />)
    const h2s = [...container.querySelectorAll('h2')].map((h) => h.textContent)
    expect(h2s).toEqual(['Terrain', 'Sites', 'Base tile', 'Countryside tiles', 'Core tiles'])
    for (const kind of ['base', 'countryside', 'core'] as const) {
      const names = [...container.querySelectorAll(`[data-tile-kind="${kind}"] h3`)].map(
        (h) => h.textContent,
      )
      expect(names).toEqual(defaultContent.tiles.filter((t) => t.kind === kind).map((t) => t.name))
    }
  })

  it('names each tile figure after its H3 alone, not the summary and hex list', () => {
    const { container } = render(<TileSheet />)
    const figures = [...container.querySelectorAll<HTMLElement>('figure[data-tile]')]
    expect(figures).toHaveLength(defaultContent.tiles.length)
    for (const figure of figures) {
      const name = figure.querySelector('h3')!
      expect(figure.getAttribute('aria-labelledby')).toBe(name.id)
      expect(name.textContent).toBe(
        defaultContent.tiles.find((t) => t.id === figure.dataset.tile)?.name,
      )
    }
  })

  it("counts each tile's sites under its name, in lower case as the / rule lines write them", () => {
    const { container } = render(<TileSheet />)
    const summaries = defaultContent.tiles.map((tile) => {
      const name = container.querySelector(`[data-tile="${tile.id}"] h3`)!
      return name.nextSibling?.textContent ?? ''
    })
    const base = defaultContent.tiles.findIndex((t) => t.kind === 'base')
    expect(summaries[base]).toBe('All 7 hexes: Plains, base')
    expect(summaries.join(', ')).toMatch(/gathering node/)
    for (const summary of summaries) {
      expect(summary).not.toMatch(/\d (Base|Gathering|Spawn|Elite)/)
    }
  })

  it('says "All 7 hexes" once on the Base tile, in its one hex line', () => {
    const { container } = render(<TileSheet />)
    const base = defaultContent.tiles.find((t) => t.kind === 'base')!
    const caption = container.querySelector(`[data-tile="${base.id}"] figcaption`)!
    expect(caption.textContent?.match(/All 7 hexes/g)).toHaveLength(1)
    expect(caption.querySelector('h3')!.nextElementSibling?.tagName).toBe('UL')
  })

  it('ends each tile\'s site count with "and", as the intro\'s tile count does', () => {
    const { container } = render(<TileSheet />)
    const meadow = defaultContent.tiles.find((t) => t.name === 'Meadowlands')!
    const name = container.querySelector(`[data-tile="${meadow.id}"] h3`)!
    expect(name.nextSibling?.textContent).toBe('2 gathering nodes and 1 spawn node')
    for (const tile of defaultContent.tiles) {
      const summary = container.querySelector(`[data-tile="${tile.id}"] h3`)!.nextSibling
      const text = summary?.textContent ?? ''
      if (/\d.*\d/.test(text)) expect(text).toMatch(/ and \d+ [^,]+$/)
    }
  })
})

describe('TileSheet hex list', () => {
  it('lists every hex of every tile as text, by position', () => {
    const { container } = render(<TileSheet />)
    // 8 tiles list 7 rows each; the Base tile, all 7 hexes alike, lists one.
    expect(container.querySelectorAll('[data-hex-row]')).toHaveLength(57)
    const tile = defaultContent.tiles.find((t) => t.kind !== 'base')!
    const rows = container.querySelectorAll(`[data-tile="${tile.id}"] [data-hex-row]`)
    rows.forEach((row, n) => {
      const i = HEX_LIST_ORDER[n]!
      expect(row.textContent).toBe(`${HEX_POSITION[i]}: ${tileHexLabel(tile, tile.hexes[i]!)}`)
    })
  })

  it('reads the center, then North and clockwise', () => {
    const { container } = render(<TileSheet />)
    const tile = defaultContent.tiles.find((t) => t.kind !== 'base')!
    const rows = container.querySelectorAll(`[data-tile="${tile.id}"] [data-hex-row]`)
    expect([...rows].map((row) => row.textContent?.split(':')[0])).toEqual([
      'Center',
      'North',
      'North-east',
      'South-east',
      'South',
      'South-west',
      'North-west',
    ])
  })

  it('names each hex with the compass word /play uses for the way to it', () => {
    const hexes = tileHexes({ q: 0, r: 0 })
    hexes.forEach((hex, i) => {
      const word = i === 0 ? 'Center' : capitalize(bearing(hexes[0]!, hex))
      expect(HEX_POSITION[i]).toBe(word)
    })
  })

  it('3.6 names every hex of the Base tile the base, in the list and the drawing', () => {
    const { container } = render(<TileSheet />)
    const tile = defaultContent.tiles.find((t) => t.kind === 'base')!
    const rows = container.querySelectorAll(`[data-tile="${tile.id}"] [data-hex-row]`)
    expect([...rows].map((row) => row.textContent)).toEqual(['All 7 hexes: Plains, base'])
    const titles = container.querySelectorAll(`[data-tile="${tile.id}"] [data-hex] title`)
    expect(titles).toHaveLength(7)
    titles.forEach((t) => expect(t.textContent).toMatch(/, base$/))
    const core = defaultContent.tiles.find((t) => t.kind === 'core')!
    const plain = core.hexes.find((h) => !h.site)!
    expect(tileHexLabel(core, plain)).toBe(hexLabel(plain))
  })

  it('capitalises terrain and names the site', () => {
    expect(hexLabel({ terrain: 'plains', site: 'base' })).toBe('Plains, base')
    expect(hexLabel({ terrain: 'lake', site: null })).toBe('Lake')
  })

  it('writes site names in lower case, as the / rule lines and /config help do', () => {
    expect(Object.values(SITE_LABEL)).toEqual([
      'base',
      'gathering node',
      'spawn node',
      'elite spawn node',
    ])
    expect(hexLabel({ terrain: 'forest', site: 'spawn-node' })).toBe('Forest, spawn node')
  })
})

describe('TileSheet terrain legend', () => {
  it('names the terrain and site lists with visible headings', () => {
    const { container } = render(<TileSheet />)
    expect(container.querySelector('#tiles-terrain')!.textContent).toBe('Terrain')
    expect(container.querySelector('#tiles-sites')!.textContent).toBe('Sites')
    expect(container.querySelector('#tiles-terrain')!.tagName).toBe('H2')
    expect(container.querySelector('#tiles-sites')!.tagName).toBe('H2')
  })

  it("3.4 names each terrain with the hex lists' capitals and says what it does to moves", () => {
    const { container } = render(<TileSheet />)
    const legend = container.querySelector('[aria-labelledby="tiles-terrain"]')!
    const names = [...legend.querySelectorAll('li')].map((li) => li.textContent)
    expect(names).toEqual([
      'Plains (no effect on movement)',
      'Forest (no effect on movement)',
      'Hills (no effect on movement)',
      'Wasteland (no effect on movement)',
      'Lake (impassable)',
      'Mountain (impassable)',
    ])
  })

  it('capitalises the tile kind in each tile drawing label', () => {
    const { container } = render(<TileSheet />)
    const labels = [...container.querySelectorAll('svg[role="img"]')].map((svg) =>
      svg.getAttribute('aria-label'),
    )
    expect(labels.length).toBeGreaterThan(0)
    for (const label of labels) expect(label).toMatch(/, (Base|Countryside|Core) tile$/)
  })
})

describe('TileSheet site legend', () => {
  it('Table 1: shows each of the 4 site icons with its name and what it does', () => {
    const { container } = render(<TileSheet />)
    const legend = container.querySelector('[aria-labelledby="tiles-sites"]')!
    expect(legend.querySelectorAll('li')).toHaveLength(4)
    expect(legend.querySelectorAll('svg[data-icon]')).toHaveLength(4)
    expect([...legend.querySelectorAll('li')].map((li) => li.textContent)).toEqual([
      "Base: The players defend it. Stand on the Base tile and play a Build card to buy an upgrade with materials. Shop I costs 4 materials. Training I costs 3 materials. Once Shop I is bought, buy cards there with currency, without playing a card. Training I opens the Training Ground's Skill draft.",
      "Gathering node: Play a card's Gather option on a gathering node with no enemy on it to get its materials (2 materials for the starter Gather card). Each node gives its materials once, then it is spent for the rest of the run.",
      'Spawn node: It gets 1 grunt at each Combat.',
      'Elite spawn node: It gets 1 elite at each Combat.',
    ])
  })
})
