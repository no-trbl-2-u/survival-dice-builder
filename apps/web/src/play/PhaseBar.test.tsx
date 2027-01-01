import { defaultContent, miniatureLimitText } from '@survival/content'
import { createGame } from '@survival/engine'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import styles from './Play.module.css'
import { PhaseBar } from './PhaseBar.tsx'

afterEach(cleanup)

describe('PhaseBar', () => {
  it('hides the current-phase arrow from screen readers and opens the miniature limit rule from the enemy counter (10.5)', () => {
    const state = { ...createGame(defaultContent.config, 1), phase: 'prepare' as const }
    render(<PhaseBar state={state} />)
    const current = screen.getByText('Prepare').closest('li')!
    expect(current.getAttribute('aria-current')).toBe('step')
    const arrow = current.querySelector('[aria-hidden="true"]')
    expect(arrow?.textContent).toBe('▶ ')
    const limit = defaultContent.config.miniatureLimit
    const count = screen.getByTestId('enemy-count')
    expect(count.textContent).toBe(`Enemies 0 of ${limit} (miniature limit)`)
    expect(count.tagName).toBe('SUMMARY')
    expect(count.hasAttribute('title')).toBe(false)
    const details = screen.getByTestId('enemy-limit')
    expect(details.tagName).toBe('DETAILS')
    expect(details.querySelector('p')?.textContent).toBe(miniatureLimitText(defaultContent.config))
    const tiles = screen.getByText(/^Tiles left/)
    expect(tiles.querySelector('[aria-hidden="true"]')?.textContent).toBe(' ·')
  })

  it('names Setup, marked current, only while the players place their figures', () => {
    const setup = createGame(defaultContent.config, 1)
    expect(setup.phase).toBe('setup')
    const first = render(<PhaseBar state={setup} />)
    const items = first.container.querySelectorAll('li')
    expect([...items].map((li) => li.textContent)).toEqual(['▶ Setup', 'Prepare', 'Combat'])
    expect(items[0]!.getAttribute('aria-current')).toBe('step')
    const second = render(<PhaseBar state={{ ...setup, phase: 'prepare' as const }} />)
    const later = second.container.querySelectorAll('li')
    expect([...later].map((li) => li.textContent)).toEqual(['▶ Prepare', 'Combat'])
  })

  it('fills only the current phase', () => {
    const state = { ...createGame(defaultContent.config, 1), phase: 'combat' as const }
    render(<PhaseBar state={state} />)
    expect(screen.getByText('Combat').closest('li')!.className).toContain(styles.current)
    expect(screen.getByText('Prepare').closest('li')!.className).not.toContain(styles.current)
  })

  it('counts the tiles left in the tile deck', () => {
    const start = createGame(defaultContent.config, 1)
    expect(start.tileDeck.length).toBeGreaterThan(1)
    render(<PhaseBar state={{ ...start, tileDeck: start.tileDeck.slice(1) }} />)
    expect(screen.getByText(/^Tiles left/).textContent).toBe(
      `Tiles left ${start.tileDeck.length - 1} ·`,
    )
  })

  it('names whose turn it is in co-op only, and not once the run is over', () => {
    const solo = { ...createGame(defaultContent.config, 1), phase: 'prepare' as const }
    render(<PhaseBar state={solo} />)
    expect(screen.queryByTestId('turn')).toBeNull()
    cleanup()
    const coop = {
      ...createGame(defaultContent.config, 1, defaultContent, { players: 2 }),
      phase: 'prepare' as const,
      current: 1,
    }
    render(<PhaseBar state={coop} />)
    expect(screen.getByTestId('turn').textContent).toBe("Player 2's turn")
    cleanup()
    render(<PhaseBar state={{ ...coop, phase: 'ended' as const }} />)
    expect(screen.queryByTestId('turn')).toBeNull()
  })

  it('names the round the run is in', () => {
    const state = { ...createGame(defaultContent.config, 1), phase: 'prepare' as const, round: 7 }
    render(<PhaseBar state={state} />)
    expect(screen.getByText(/^Round/).textContent).toBe('Round 7')
  })

  it('gives each phase its own colour class, current or not', () => {
    const setup = createGame(defaultContent.config, 1)
    const { container } = render(<PhaseBar state={setup} />)
    const [first, second, third] = [...container.querySelectorAll('li')]
    expect(first!.className).toContain(styles.setup)
    expect(second!.className).toContain(styles.prepare)
    expect(third!.className).toContain(styles.combat)
    expect(second!.className).not.toContain(styles.combat)
  })

  it('counts the enemy miniatures on the map against the limit (10.5)', () => {
    const start = { ...createGame(defaultContent.config, 1), phase: 'combat' as const }
    const enemies = [
      { id: 'e1', kind: 'grunt', hex: { q: 0, r: -3 }, health: 1 },
      { id: 'e2', kind: 'elite', hex: { q: 3, r: 0 }, health: 2 },
    ]
    render(<PhaseBar state={{ ...start, enemies } as never} />)
    expect(screen.getByTestId('enemy-count').textContent).toBe(
      `Enemies 2 of ${defaultContent.config.miniatureLimit} (miniature limit)`,
    )
  })
})
