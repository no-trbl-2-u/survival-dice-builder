import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { CreditsPage } from './CreditsPage.tsx'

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
})
