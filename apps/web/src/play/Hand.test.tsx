import { defaultContent } from '@survival/content'
import { createGame, type Action } from '@survival/engine'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Hand } from './Hand.tsx'

afterEach(cleanup)

describe('the Hand heading names whose hand it is (16.3)', () => {
  it('reads "Your hand" solo', () => {
    render(<Hand state={createGame(defaultContent.config, 1)} legal={[]} act={() => {}} />)
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Your hand')
    expect(screen.getByTestId('hand-status').textContent).toMatch(
      /^Top halves up \(Prepare\)\. Deck \d+, discard 0\.$/,
    )
  })

  it('reads "Player 2\'s hand" on the second player\'s turn in co-op', () => {
    const game = {
      ...createGame(defaultContent.config, 1, defaultContent, { players: 3 }),
      current: 1,
    }
    render(<Hand state={game} legal={[]} act={() => {}} />)
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe("Player 2's hand")
  })
})

describe('Hand edges that survive mutation', () => {
  type Opts = Readonly<{
    up?: 'top' | 'bottom'
    model?: 'engage' | 'exchange'
    hand?: readonly string[]
    players?: number
    current?: number
  }>
  /** The current player holds `hand` (Blink, Haul by default), 3 cards in deck and 1 discarded. */
  const game = ({
    up = 'top',
    model = 'engage',
    hand = ['blink', 'haul'],
    players = 1,
    current = 0,
  }: Opts = {}) => {
    const base = createGame(defaultContent.config, 1, defaultContent, { players })
    return {
      ...base,
      current,
      config: { ...base.config, combat: { ...base.config.combat, model } },
      players: base.players.map((p, i) =>
        i === current
          ? {
              ...p,
              orientation: up,
              hand: hand.map((def, n) => ({ id: `c${n}`, def })),
              deck: ['haul', 'haul', 'haul'].map((def, n) => ({ id: `d${n}`, def })),
              discard: [{ id: 'x0', def: 'haul' }],
            }
          : { ...p, hand: [] },
      ),
    }
  }
  const cards = () => screen.getAllByRole('listitem')
  const buttons = (li: HTMLElement) =>
    within(li)
      .queryAllByRole('button')
      .map((b) => b.textContent)

  it('16.3 names the region by its heading and counts the deck and discard, not the hand', () => {
    render(<Hand state={game()} legal={[]} act={() => {}} />)
    expect(screen.getByRole('region', { name: 'Your hand' })).toBeTruthy()
    expect(screen.queryByRole('region', { name: 'Hand' })).toBeNull()
    expect(screen.getByTestId('hand-status').textContent).toBe(
      'Top halves up (Prepare). Deck 3, discard 1.',
    )
    expect(screen.queryByText('No cards in hand.')).toBeNull()
  })

  it('16.3 says "No cards in hand." only when the hand is empty', () => {
    render(<Hand state={game({ hand: [] })} legal={[]} act={() => {}} />)
    expect(screen.getByText('No cards in hand.')).toBeTruthy()
  })

  it("16.3 shows the current player's hand in co-op", () => {
    render(
      <Hand state={game({ players: 2, current: 1, hand: ['blink'] })} legal={[]} act={() => {}} />,
    )
    expect(cards()).toHaveLength(1)
    expect(cards()[0]?.textContent).toContain('Blink')
  })

  it('7.2 in Prepare offers Play and Discard per card, each for its own action', () => {
    const act = vi.fn<(a: Action) => void>()
    const legal: Action[] = [
      { type: 'playCard', card: 'c0' },
      { type: 'discardCard', card: 'c1' },
    ]
    render(<Hand state={game()} legal={legal} act={act} />)
    const [blink, haul] = cards()
    if (!blink || !haul) throw new Error('no cards')
    expect(buttons(blink)).toEqual(['Play Blink'])
    expect(buttons(haul)).toEqual(['Discard Haul'])
    expect(blink.querySelector('[data-up]')?.getAttribute('data-up')).toBe('top')
    fireEvent.click(within(blink).getByRole('button'))
    fireEvent.click(within(haul).getByRole('button'))
    expect(act.mock.calls).toEqual([[legal[0]], [legal[1]]])
  })

  it('7.2 with exchanges, Play in Combat names the bottom-half effects and the card turns', () => {
    const act = vi.fn<(a: Action) => void>()
    const legal: Action[] = [{ type: 'playCard', card: 'c0' }]
    render(<Hand state={game({ up: 'bottom', model: 'exchange' })} legal={legal} act={act} />)
    const [blink] = cards()
    if (!blink) throw new Error('no card')
    expect(screen.getByTestId('hand-status').textContent).toBe(
      'Bottom halves up (Combat). Deck 3, discard 1.',
    )
    expect(buttons(blink)).toEqual(['Play Reroll all dice, +1 die'])
    expect([...blink.querySelectorAll('[data-up]')].map((e) => e.getAttribute('data-up'))).toEqual([
      'bottom',
      'bottom',
    ])
    expect(blink.textContent).toContain('Active half: Combat, Reroll all dice, +1 die')
    fireEvent.click(within(blink).getByRole('button'))
    expect(act.mock.calls).toEqual([[legal[0]]])
  })

  it('Combat v3 offers 1 button per legal option of each card, Engage as the primary', () => {
    const act = vi.fn<(a: Action) => void>()
    const legal: Action[] = [
      { type: 'playOption', card: 'c0', option: 0 },
      { type: 'engage', card: 'c0', option: 1 },
      { type: 'engage', card: 'c1', option: 0 },
    ]
    render(<Hand state={game({ up: 'bottom' })} legal={legal} act={act} />)
    const [blink, haul] = cards()
    if (!blink || !haul) throw new Error('no cards')
    expect(buttons(blink)).toEqual(['Move 5', 'Engage'])
    expect(buttons(haul)).toEqual(['Engage'])
    expect(blink.textContent).toContain('Active half: Combat, Move 5 / Engage')
    const [move, engage] = within(blink).getAllByRole('button')
    expect(move?.getAttribute('class') ?? '').toBe('')
    expect(engage?.getAttribute('class') ?? '').not.toBe('')
    if (!move || !engage) throw new Error('no buttons')
    fireEvent.click(move)
    fireEvent.click(engage)
    fireEvent.click(within(haul).getByRole('button'))
    expect(act.mock.calls).toEqual([[legal[0]], [legal[1]], [legal[2]]])
  })
})
