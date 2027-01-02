import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

/**
 * The real ASSETS.md gives every asset by a named artist one license and every section an
 * asset, so these registers reach the lines and intros it does not: a line under a license
 * of its own, a source that is not a web address, an intro with no in-house line, a section
 * with none under the common license, and an empty section.
 */
const HEAD =
  '| Asset | Local path | Source | License | License URL | Attribution | Status | Checked |'
const row = (cells: readonly string[]) => `| ${cells.join(' | ')} | in use | 2026-01-01 |`
const cc = ['CC BY 3.0', 'https://example.org/by3']
const named = (asset: string, file: string) =>
  row([
    asset,
    `assets/icons/game/${file}.svg`,
    `https://example.org/${file}`,
    ...cc,
    `${asset} icon by Ann, site.net, CC BY 3.0`,
  ])
const OWN_LICENSE = row([
  'Gamma',
  'assets/icons/game/gamma.svg',
  'https://example.org/gamma',
  'CC BY 4.0',
  'https://example.org/by4',
  'Gamma icon by Bo, other.org',
])
const NO_URL = row([
  'Delta',
  'assets/icons/game/delta.svg',
  'made on paper',
  'Own terms',
  '-',
  'Delta sketch',
])
const IN_HOUSE = row([
  'Epsilon',
  'assets/icons/game/epsilon.svg',
  'drawn in-repo',
  'Project-owned',
  '-',
  'none required',
])

async function renderWith(lines: readonly string[]) {
  vi.resetModules()
  vi.doMock('../../../../ASSETS.md?raw', () => ({ default: [HEAD, ...lines].join('\n') }))
  const { CreditsPage } = await import('./CreditsPage.tsx')
  return render(<CreditsPage />)
}

describe('CreditsPage on other registers', () => {
  afterEach(() => {
    cleanup()
    vi.doUnmock('../../../../ASSETS.md?raw')
  })

  it('names and links a license of its own on its line, and leaves a plain source unlinked', async () => {
    await renderWith([named('Alpha', 'alpha'), named('Beta', 'beta'), OWN_LICENSE, NO_URL])
    const list = screen.getByTestId('credits-assets')
    expect([...list.querySelectorAll('li')].map((li) => li.textContent)).toEqual([
      'Alpha: Alpha icon by Ann, site.net',
      'Beta: Beta icon by Ann, site.net',
      'Gamma: Gamma icon by Bo, other.org (CC BY 4.0)',
      'Delta: Delta (Own terms)',
    ])
    expect(screen.getByRole('link', { name: 'CC BY 4.0' }).getAttribute('href')).toBe(
      'https://example.org/by4',
    )
    expect(screen.queryByRole('link', { name: 'Delta' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Own terms' })).toBeNull()
  })

  it('opens on "Unless a line says otherwise" with no in-house note when no line is in-house', async () => {
    await renderWith([named('Alpha', 'alpha'), named('Beta', 'beta'), OWN_LICENSE])
    expect(screen.getByText(/every icon is under/).textContent).toBe(
      'Unless a line says otherwise, every icon is under CC BY 3.0. Each title links to its source.',
    )
  })

  it('keeps "Unless a line says otherwise" for the named artists when one has another license', async () => {
    await renderWith([named('Alpha', 'alpha'), named('Beta', 'beta'), OWN_LICENSE, IN_HOUSE])
    expect(screen.getByText(/by a named artist is under/).textContent).toBe(
      'Unless a line says otherwise, every icon by a named artist is under CC BY 3.0. The icons drawn for this game are owned by the project and need no credit. Each title links to its source.',
    )
  })

  it('draws an empty section as its heading and an empty list, with no license sentence', async () => {
    await renderWith([named('Alpha', 'alpha')])
    expect(screen.queryByText(/every texture/i)).toBeNull()
    expect(screen.getByTestId('credits-textures').children).toHaveLength(0)
  })
})
