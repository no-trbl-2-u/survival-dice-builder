import register from '../../../../ASSETS.md?raw'
import { describe, expect, it } from 'vitest'
import {
  assetCredits,
  commonLicense,
  creditGroups,
  fontCredits,
  parseAttribution,
} from './credits.ts'

const iconFiles = Object.keys(import.meta.glob('../../../../assets/icons/*/*.svg')).map((p) =>
  p.replace(/^(\.\.\/)+/, ''),
)

describe('credits', () => {
  it('lists every asset marked in use, and no candidates', () => {
    const inUse = register.split('\n').filter((l) => /\|\s*in use\s*\|/.test(l)).length
    const credits = assetCredits(register)
    expect(credits).toHaveLength(inUse)
    expect(credits.length).toBeGreaterThan(10)
    expect(credits.map((c) => c.path)).toContain('assets/icons/dice/sword.svg')
    expect(credits.some((c) => c.path.includes('kenney'))).toBe(false)
  })

  it('lists every file under assets/icons', () => {
    const paths = new Set(assetCredits(register).map((c) => c.path))
    expect(iconFiles.length).toBeGreaterThan(10)
    expect(iconFiles.filter((f) => !paths.has(f))).toEqual([])
  })

  it('splits an attribution into work, author, and site', () => {
    expect(parseAttribution('Broadsword icon by Lorc, game-icons.net, CC BY 3.0')).toEqual({
      work: 'Broadsword icon',
      author: 'Lorc',
      site: 'game-icons.net',
    })
    expect(parseAttribution('none required')).toBeNull()
    for (const c of assetCredits(register)) {
      if (c.attribution !== 'none required') expect(parseAttribution(c.attribution)).not.toBeNull()
    }
  })

  it('finds the license most icons share', () => {
    expect(commonLicense(assetCredits(register))?.license).toBe('CC BY 3.0')
    expect(commonLicense([])).toBeNull()
  })

  it('splits the assets into icons and textures, losing none', () => {
    const credits = assetCredits(register)
    const { icons, textures } = creditGroups(credits)
    expect(icons.length + textures.length).toBe(credits.length)
    expect(textures.map((c) => c.path)).toContain('assets/textures/ambientcg-wood049.webp')
    expect(icons.some((c) => c.path.startsWith('assets/textures/'))).toBe(false)
    expect(commonLicense(textures)?.license).toBe('CC0')
  })

  it('lists the fonts', () => {
    expect(fontCredits(register).map((f) => f.font)).toEqual(['Alfa Slab One', 'Bitter'])
  })

  it('credits only full register rows whose file lives under assets/', () => {
    const text = [
      '| Asset | Local path | Source | License | License URL | Attribution | Status | Checked |',
      '|---|---|---|---|---|---|---|---|',
      '| Sword | `assets/icons/dice/sword.svg` | src | CC BY 3.0 | url | Sword by Lorc, game-icons.net | in use | 2026-10-01 |',
      '| Logo | `public/logo.svg` | src | CC0 | url | none required | in use | 2026-10-01 |',
      '| Short | `assets/icons/short.svg` | src | CC0 | url | none required | in use |',
    ].join('\n')
    expect(assetCredits(text).map((c) => c.asset)).toEqual(['Sword'])
  })

  it('credits register rows with spaces around them (ASSETS.md is hand-formatted)', () => {
    const assets = [
      '| Asset | Local path | Source | License | License URL | Attribution | Status | Checked |',
      '|---|---|---|---|---|---|---|---|',
      '  | Sword | `assets/icons/dice/sword.svg` | src | CC BY 3.0 | url | Sword by Lorc, game-icons.net | in use | 2026-10-01 |  ',
    ].join('\n')
    expect(assetCredits(assets).map((c) => [c.asset, c.path])).toEqual([
      ['Sword', 'assets/icons/dice/sword.svg'],
    ])
    const fonts = [
      '## Fonts',
      '| Font | Role | Source | License | License URL |',
      '|---|---|---|---|---|',
      '| Bitter | body | src | SIL OFL 1.1 | url |   ',
      '## Libraries',
    ].join('\n')
    expect(fontCredits(fonts).map((f) => [f.font, f.licenseUrl])).toEqual([['Bitter', 'url']])
  })

  it('counts licenses to find the common one, whatever comes first', () => {
    const credit = (license: string) => ({
      asset: license,
      path: '',
      source: '',
      license,
      licenseUrl: `${license} url`,
      attribution: '',
    })
    expect(commonLicense([credit('CC0'), credit('CC BY 3.0'), credit('CC BY 3.0')])).toEqual({
      license: 'CC BY 3.0',
      licenseUrl: 'CC BY 3.0 url',
    })
  })

  it('skips font rows that do not have the five font columns', () => {
    const text = [
      '## Fonts',
      '| Font | Role | Source | License | License URL |',
      '|---|---|---|---|---|',
      '| Bitter | body | src | SIL OFL 1.1 | url |',
      '| Stray | body | src | SIL OFL 1.1 | url | extra |',
      '## Libraries',
    ].join('\n')
    expect(fontCredits(text).map((f) => f.font)).toEqual(['Bitter'])
  })
})
