import { defaultContent, miniatureLimitText } from '@survival/content'
import { createGame } from '@survival/engine'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PhaseBar } from './PhaseBar.tsx'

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
})
