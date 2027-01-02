import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { issuesUrl } from '../decisions/Inline.tsx'
import styles from './CreditsPage.module.css'
import { CreditsPage } from './CreditsPage.tsx'

/** The list item of the credit line that opens with `asset`. */
const lineOf = (asset: string) => {
  const li = screen.getByText(asset, { selector: 'strong' }).closest('li')
  if (!li) throw new Error(`no line for ${asset}`)
  return li
}

describe('CreditsPage', () => {
  afterEach(cleanup)

  it('opens the lede on a full sentence', () => {
    render(<CreditsPage />)
    expect(screen.getByText(/every asset in the game/).textContent).toBe(
      'This page lists every asset in the game and its license. If a credit is missing or wrong, open an issue (on GitHub).',
    )
  })

  it('says the Sound line in two sentences (critique pass 89)', () => {
    render(<CreditsPage />)
    expect(screen.getByText(/no sound files/).textContent).toBe(
      'Every sound is made in the browser. There are no sound files.',
    )
  })

  it('ends an in-house line at "drawn for this game", with no gloss or license note', () => {
    render(<CreditsPage />)
    const list = screen.getByTestId('credits-assets').textContent
    expect(list).toContain('Blank die face (empty): drawn for this game')
    expect(list).toContain('Miss enemy die face (empty): drawn for this game')
    expect(list).not.toContain('Project-owned')
    expect(list).not.toMatch(/shows nothing/)
  })
  it('capitalises the enemy die faces as the rules and /play do', () => {
    render(<CreditsPage />)
    const list = screen.getByTestId('credits-assets').textContent
    expect(list).toContain('Hit enemy die face (claw marks): drawn for this game')
    expect(list).toContain('Special enemy die face (skull): drawn for this game')
    expect(list).not.toMatch(/(hit|miss|special) enemy die face/)
  })
  it('gives each enemy die face line one colon, as the action die face lines do', () => {
    render(<CreditsPage />)
    const list = screen.getByTestId('credits-assets').textContent ?? ''
    expect(list).not.toContain('Enemy die face:')
    for (const face of ['Hit', 'Miss', 'Special']) {
      expect(list).toMatch(new RegExp(`${face} enemy die face \\([a-z ]+\\): drawn for this game`))
    }
  })
  it('names the elite spawn node on the Ogre line, as /tiles and /play draw it with that icon', () => {
    render(<CreditsPage />)
    expect(screen.getByTestId('credits-assets').textContent).toContain(
      'Elite and elite spawn node: Ogre icon',
    )
  })
  it('excludes the icons drawn for this game from the icon license sentence', () => {
    render(<CreditsPage />)
    expect(screen.getByText(/Every icon by a named artist is under/).textContent).toBe(
      'Every icon by a named artist is under CC BY 3.0. The icons drawn for this game are owned by the project and need no credit. Each title links to its source.',
    )
    expect(screen.queryByText(/Unless a line says otherwise/)).toBeNull()
    expect(screen.getByText(/Every texture is under/).textContent).toBe(
      'Every texture is under CC0. Each title links to its source.',
    )
  })
  it('gives every font and library a role, a source link and a unique license link', () => {
    render(<CreditsPage />)
    expect(screen.getByTestId('credits-fonts').textContent).toContain(
      'Alfa Slab One (headings): Alfa Slab One license (SIL OFL 1.1)',
    )
    expect(screen.getByTestId('credits-fonts').textContent).toContain(
      'Bitter (body text and numbers): Bitter license (SIL OFL 1.1)',
    )
    expect(screen.getByTestId('credits-software').textContent).toContain(
      'Zod (rules data and saved config checks): Zod license (MIT)',
    )
    expect(screen.getByRole('link', { name: 'React' }).getAttribute('href')).toBe(
      'https://react.dev/',
    )
    expect(screen.getByRole('link', { name: 'Alfa Slab One' }).getAttribute('href')).toBe(
      'https://fonts.google.com/specimen/Alfa+Slab+One',
    )
    // No two Fonts or Software links share a name.
    const names = [screen.getByTestId('credits-fonts'), screen.getByTestId('credits-software')]
      .flatMap((ul) => [...ul.querySelectorAll('a')])
      .map((a) => a.textContent)
    expect(new Set(names).size).toBe(names.length)
    expect(names).not.toContain('MIT')
  })
  it('draws the page class, the five section headings in order and a list class on each list', () => {
    const { container } = render(<CreditsPage />)
    expect(container.firstElementChild?.className).toBe(styles.page)
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Icons',
      'Textures',
      'Fonts',
      'Software',
      'Sound',
    ])
    for (const id of ['credits-assets', 'credits-textures', 'credits-fonts', 'credits-software']) {
      expect(screen.getByTestId(id).className).toBe(styles.list)
    }
  })
  it('links the lede to the issues page', () => {
    render(<CreditsPage />)
    expect(screen.getByRole('link', { name: 'open an issue' }).getAttribute('href')).toBe(issuesUrl)
  })
  it('links each shared license once, above its list, and names it on no line', () => {
    render(<CreditsPage />)
    expect(screen.getByRole('link', { name: 'CC BY 3.0' }).getAttribute('href')).toBe(
      'https://creativecommons.org/licenses/by/3.0/',
    )
    expect(screen.getByRole('link', { name: 'CC0' }).getAttribute('href')).toBe(
      'https://docs.ambientcg.com/license/',
    )
    expect(screen.getByTestId('credits-assets').textContent).not.toContain('CC BY')
    expect(screen.getByTestId('credits-textures').textContent).not.toContain('CC0')
  })
  it("gives a named artist's line the bold asset, the linked work, the author and the site", () => {
    render(<CreditsPage />)
    expect(lineOf('Sword die face').textContent).toBe(
      'Sword die face: Broadsword icon by Lorc, game-icons.net',
    )
    expect(screen.getByRole('link', { name: 'Broadsword icon' }).getAttribute('href')).toBe(
      'https://game-icons.net/1x1/lorc/broadsword.html',
    )
    expect(lineOf('Felt (dice tray lining)').textContent).toBe(
      'Felt (dice tray lining): Fabric034 material by ambientCG, ambientcg.com',
    )
    expect(screen.getByRole('link', { name: 'Fabric034 material' }).getAttribute('href')).toBe(
      'https://ambientcg.com/view?id=Fabric034',
    )
  })
  it('draws a die face or game icon before its line, and none for an empty face or a texture', () => {
    render(<CreditsPage />)
    const sword = lineOf('Sword die face').querySelector('svg')
    expect(sword?.getAttribute('data-icon')).toBe('face-sword')
    expect(sword?.getAttribute('width')).toBe('1.5rem')
    expect(lineOf('Health').querySelector('svg')?.getAttribute('data-icon')).toBe('health')
    expect(lineOf('Blank die face (empty)').querySelector('svg')).toBeNull()
    expect(screen.getByTestId('credits-textures').querySelector('svg')).toBeNull()
  })
  it('bolds each font and library name inside its source link and links its license', () => {
    render(<CreditsPage />)
    for (const name of ['Bitter', 'three.js']) {
      expect(within(screen.getByRole('link', { name })).getByText(name).tagName).toBe('STRONG')
    }
    expect(
      screen.getByRole('link', { name: 'Bitter license (SIL OFL 1.1)' }).getAttribute('href'),
    ).toBe('https://github.com/google/fonts/blob/main/ofl/bitter/OFL.txt')
    expect(screen.getByRole('link', { name: 'three.js license (MIT)' }).getAttribute('href')).toBe(
      'https://github.com/mrdoob/three.js/blob/dev/LICENSE',
    )
  })
})
