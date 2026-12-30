import { defaultContent, GameConfigSchema } from '@survival/content'
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import {
  cardCount,
  ConfigPage,
  draftCombatModel,
  fieldOrder,
  groupHeading,
  sectionLinks,
  SundialDaysEditor,
} from './ConfigPage.tsx'

describe('draftCombatModel', () => {
  it("reads the draft's Combat model, else the default config's", () => {
    expect(draftCombatModel({ combat: { model: 'exchange' } })).toBe('exchange')
    expect(draftCombatModel({ combat: { model: 'engage' } })).toBe('engage')
    expect(draftCombatModel({ combat: { model: 'nonsense' } })).toBe(
      defaultContent.config.combat.model,
    )
    expect(draftCombatModel(null)).toBe(defaultContent.config.combat.model)
  })
})

describe('cardCount', () => {
  it('says "1 card" for a one-card deck and "N cards" otherwise', () => {
    expect(cardCount(1)).toBe('1 card')
    expect(cardCount(0)).toBe('0 cards')
    expect(cardCount(10)).toBe('10 cards')
  })
})

describe('groupHeading', () => {
  it('makes a section an h2 and a nested group an h3, and leaves the root plain', () => {
    const html = (depth: number) =>
      renderToStaticMarkup(
        groupHeading(depth, 'Combat') as Parameters<typeof renderToStaticMarkup>[0],
      )
    expect(html(0)).toBe('Combat')
    expect(html(1)).toMatch(/^<h2 [^>]*>Combat<\/h2>$/)
    expect(html(2)).toMatch(/^<h3 [^>]*>Combat<\/h3>$/)
    expect(html(3)).toMatch(/^<h3 [^>]*>Combat<\/h3>$/)
  })
})

describe('fieldOrder', () => {
  type Node = Parameters<typeof fieldOrder>[0][string]
  const group = (node: Node): Node | undefined => {
    const inner = node.def.innerType
    if ((node.def.type === 'default' || node.def.type === 'optional') && inner) return group(inner)
    return node.def.type === 'object' && node.shape ? node : undefined
  }

  it('puts the root-level miniature limit before the first section, not under Experience (critique pass 69)', () => {
    const root = GameConfigSchema as unknown as Node
    const keys = fieldOrder(root.shape!).map(([key]) => key)
    expect(keys[0]).toBe('miniatureLimit')
    expect(keys.indexOf('miniatureLimit')).toBeLessThan(keys.indexOf('players'))
  })

  it('never renders a field after a nested group, at any depth', () => {
    const check = (node: Node, path: string): void => {
      let seenGroup = ''
      for (const [key, child] of fieldOrder(node.shape!)) {
        const sub = group(child)
        if (sub) {
          seenGroup = key
          check(sub, `${path}${key}.`)
        } else {
          expect(seenGroup, `${path}${key} follows the ${seenGroup} group`).toBe('')
        }
      }
    }
    check(GameConfigSchema as unknown as Node, '')
  })
})

describe('sectionLinks', () => {
  it('lists each section under the root once, in render order, by its heading label (critique pass 88)', () => {
    const links = sectionLinks(GameConfigSchema as unknown as Parameters<typeof sectionLinks>[0])
    expect(links[0]).toEqual({ id: 'cfg-players', label: 'Players' })
    expect(links.at(-1)).toEqual({ id: 'cfg-rulings', label: 'Designer rulings' })
    expect(links.map((l) => l.label)).toContain('Shop')
    expect(links.map((l) => l.label)).not.toContain('Miniature limit')
    expect(new Set(links.map((l) => l.id)).size).toBe(links.length)
    expect(links.length).toBeGreaterThan(10)
  })
})

describe('SundialDaysEditor', () => {
  it('captions each day with its place, name and what sets it apart (critique pass 47)', () => {
    const days = defaultContent.config.calendar!.sundial.days
    const html = renderToStaticMarkup(
      createElement(SundialDaysEditor, { groupA11y: {}, value: days, onChange: () => {} }),
    )
    expect(html).toContain('Day 1: Dawn (no enemies, a Respite)')
    expect(html).toContain('Day 6: Feast (a Respite)')
    expect(html).toContain('Day 7: Blood Moon (1 extra elite)')
    expect(html).toContain('Day 2: Raid<')
  })

  it('labels each day field on screen and says grunts, not enemies (critique pass 86)', () => {
    const days = defaultContent.config.calendar!.sundial.days
    const html = renderToStaticMarkup(
      createElement(SundialDaysEditor, { groupA11y: {}, value: days, onChange: () => {} }),
    )
    for (const text of [
      '<label>Name<input',
      '<label>Grunts at each spawn node<input',
      '<label>Elites at each elite spawn node<input',
      '<label>Extra elites<input',
      '<label>Boon<select',
    ]) {
      expect(html).toContain(text)
    }
    expect(html).toContain('aria-label="Day 1: grunts at each spawn node"')
    expect(html).toContain('aria-label="Day 8: extra elites"')
    expect(html).not.toContain('enemies at each')
  })
})

describe('ConfigPage section help', () => {
  it('links the Tile sheet the Map tiles help names (critique pass 94)', () => {
    const html = renderToStaticMarkup(createElement(ConfigPage))
    expect(html).toContain(
      'The tiles and their counts are on the <a href="/tiles">Tile sheet</a>. They are fixed in this build and have no field here.',
    )
  })
})
