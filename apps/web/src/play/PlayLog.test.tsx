import { defaultContent } from '@survival/content'
import { createGame } from '@survival/engine'
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PlayLog } from './PlayLog.tsx'
import styles from './Play.module.css'

afterEach(cleanup)

/** A solo run whose log holds `n` deck shuffles, the k-th with k cards, so each line is unique. */
const withShuffles = (n: number, rule = '7.1') => {
  const state = createGame(defaultContent.config, 1)
  const log = Array.from({ length: n }, (_, i) => ({
    type: 'deckShuffled',
    rule,
    player: state.players[0]?.id,
    cards: i + 1,
  }))
  return { ...state, log } as never
}

const lines = () => within(screen.getByTestId('play-log')).queryAllByRole('listitem')

describe('the /play event log', () => {
  it('is a region named by its visible heading, with an empty list before anything happens', () => {
    render(<PlayLog state={withShuffles(0)} />)
    const region = screen.getByRole('region', { name: 'What happened (newest first)' })
    expect(within(region).getByRole('heading', { level: 2 }).textContent).toBe(
      'What happened (newest first)',
    )
    expect(screen.queryByRole('region', { name: 'Event log' })).toBeNull()
    expect(lines()).toHaveLength(0)
    expect(screen.queryByTestId('play-log-count')).toBeNull()
  })

  it('numbers the list in reverse, so the newest line carries the highest number', () => {
    render(<PlayLog state={withShuffles(3)} />)
    expect(screen.getByTestId('play-log').hasAttribute('reversed')).toBe(true)
  })

  it('shows the newest line first, each followed by the rule behind it', () => {
    render(<PlayLog state={withShuffles(3)} />)
    expect(lines().map((li) => li.textContent)).toEqual([
      'Your deck shuffled (3 cards). rule 7.1',
      'Your deck shuffled (2 cards). rule 7.1',
      'Your deck shuffled (1 card). rule 7.1',
    ])
  })

  it('keeps only the 60 newest lines in a long run', () => {
    render(<PlayLog state={withShuffles(75)} />)
    const shown = lines()
    expect(shown).toHaveLength(60)
    expect(shown[0]?.textContent).toContain('(75 cards)')
    expect(shown[59]?.textContent).toContain('(16 cards)')
    expect(screen.getByTestId('play-log-count').textContent).toBe(
      'Showing the 60 newest of 75 lines.',
    )
  })

  it('says nothing about hidden lines while the whole log fits', () => {
    render(<PlayLog state={withShuffles(60)} />)
    expect(lines()).toHaveLength(60)
    expect(screen.queryByTestId('play-log-count')).toBeNull()
  })

  it('says "not in the written rules" for a tag that names no section', () => {
    render(<PlayLog state={withShuffles(1, 'Combat v3')} />)
    expect(lines()[0]?.textContent).toBe('Your deck shuffled (1 card). not in the written rules')
  })

  it('cites a mixed tag as a player reads it: "Combat v3" becomes "engagements"', () => {
    render(<PlayLog state={withShuffles(1, '7.8, Combat v3')} />)
    expect(lines()[0]?.textContent).toBe('Your deck shuffled (1 card). rule 7.8, engagements')
  })

  it('draws the panel, heading, count note, list and rule notes with their own classes', () => {
    render(<PlayLog state={withShuffles(61)} />)
    const region = screen.getByRole('region', { name: 'What happened (newest first)' })
    expect(region.className).toBe(styles.panel)
    expect(within(region).getByRole('heading', { level: 2 }).className).toBe(styles.panelTitle)
    expect(screen.getByTestId('play-log-count').className).toBe(styles.muted)
    expect(screen.getByTestId('play-log').className).toBe(styles.log)
    const notes = lines().map((li) => li.querySelector('span'))
    expect(notes).toHaveLength(60)
    notes.forEach((note) => {
      expect(note?.className).toBe(styles.rule)
      expect(note?.textContent).toBe('rule 7.1')
    })
  })
})
