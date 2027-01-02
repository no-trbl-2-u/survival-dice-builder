import { defaultContent } from '@survival/content'
import { createGame, type GameState } from '@survival/engine'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BasePanel } from './BasePanel.tsx'
import { cardText } from './effectText.ts'
import styles from './Play.module.css'

afterEach(cleanup)

/** A solo run with a Build of `level` active on the base, less `costReduction`. */
function building(costReduction: number, level: number): GameState {
  const game = createGame(defaultContent.config, 1)
  return {
    ...game,
    active: { kind: 'build', buildsLeft: 1, costReduction, level },
    players: game.players.map((p) => ({ ...p, materials: 10 })),
  }
}

const legal = [
  { type: 'buyUpgrade', upgrade: 'shop-1' },
  { type: 'buyUpgrade', upgrade: 'training-1' },
] as const

describe('the base region (16.3)', () => {
  it('takes its name from the Base health heading, not a fixed "Base"', () => {
    render(<BasePanel state={building(0, 1)} legal={legal} act={() => {}} />)
    const name = screen.getByRole('heading', { level: 2 }).textContent ?? ''
    expect(name).toMatch(/^ ?Base — \d+ \/ \d+ health$/)
    expect(screen.getByRole('region', { name: name.trim() })).toBeTruthy()
    expect(screen.queryByRole('region', { name: 'Base' })).toBeNull()
  })
})

describe('base upgrade prices (rules 11.2, 11.4; row 42)', () => {
  it('a plain Build shows the list price', () => {
    render(<BasePanel state={building(0, 1)} legal={legal} act={() => {}} />)
    expect(screen.getByRole('button', { name: 'Buy Shop I (4 materials)' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Buy Training I (3 materials)' })).toBeTruthy()
  })

  it('an Engineer Build shows the price it charges, with "1 material" singular', () => {
    render(<BasePanel state={building(2, 2)} legal={legal} act={() => {}} />)
    expect(screen.getByRole('button', { name: 'Buy Shop I (2 materials)' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Buy Training I (1 material)' })).toBeTruthy()
    expect(screen.getByText('Shop II: out of reach')).toBeTruthy()
  })
})

describe('upgrade tiers no Build card can buy (rules 11.4, 17; row 78)', () => {
  it('reads "out of reach" with the reason, not a price', () => {
    render(<BasePanel state={createGame(defaultContent.config, 1)} legal={[]} act={() => {}} />)
    expect(screen.getByText('Shop I: 4 materials')).toBeTruthy()
    for (const name of ['Shop II', 'Shop III', 'Training II', 'Training III'])
      expect(screen.getByText(`${name}: out of reach`)).toBeTruthy()
    expect(screen.getByTestId('upgrade-reach').textContent).toBe(
      'Out of reach: Build cards can buy only Shop I and Training I.',
    )
    expect(screen.getByTestId('upgrade-hint')).toBeTruthy()
  })

  it('the Build-card hint counts materials with "1 material" singular', () => {
    const game = createGame(defaultContent.config, 1)
    const one = { ...game, players: game.players.map((p) => ({ ...p, materials: 1 })) }
    render(<BasePanel state={one} legal={[]} act={() => {}} />)
    expect(screen.getByTestId('upgrade-hint').textContent).toContain('You have 1 material.')
    cleanup()
    const two = { ...game, players: game.players.map((p) => ({ ...p, materials: 2 })) }
    render(<BasePanel state={two} legal={[]} act={() => {}} />)
    expect(screen.getByTestId('upgrade-hint').textContent).toContain('You have 2 materials.')
  })

  it('drops the Build-card hint once every tier in reach is bought', () => {
    const game = createGame(defaultContent.config, 1)
    const state = { ...game, upgrades: ['shop-1', 'training-1'] }
    render(<BasePanel state={state} legal={[]} act={() => {}} />)
    expect(screen.queryByTestId('upgrade-hint')).toBeNull()
  })

  it('with buildLevels "any" every tier shows its price and no reason', () => {
    const config = {
      ...defaultContent.config,
      rulings: { ...defaultContent.config.rulings, buildLevels: 'any' as const },
    }
    render(<BasePanel state={createGame(config, 1)} legal={[]} act={() => {}} />)
    expect(screen.getByText('Shop II: 6 materials')).toBeTruthy()
    expect(screen.queryByTestId('upgrade-reach')).toBeNull()
  })
})

describe('whose materials and currency the Base panel counts (16.3)', () => {
  it('says "You have" solo', () => {
    const game = createGame(defaultContent.config, 1)
    render(<BasePanel state={game} legal={[]} act={() => {}} />)
    expect(screen.getByTestId('upgrade-hint').textContent).toContain('You have 0 materials.')
    expect(screen.getByRole('heading', { name: /Shop offers/ }).textContent).toMatch(
      /you have\s+0\s+currency/,
    )
  })

  it("names the seat on the second player's turn in co-op", () => {
    const game = createGame(defaultContent.config, 1)
    const solo = game.players[0]!
    const coop = {
      ...game,
      current: 1,
      players: [solo, { ...solo, materials: 2, currency: 3 }],
    }
    render(<BasePanel state={coop} legal={[]} act={() => {}} />)
    const hint = screen.getByTestId('upgrade-hint').textContent ?? ''
    expect(hint).toContain('Player 2 has 2 materials.')
    expect(hint).not.toContain('You have')
    expect(screen.getByRole('heading', { name: /Shop offers/ }).textContent).toMatch(
      /Player 2 has\s+3\s+currency/,
    )
  })

  it('the Shop hint names whose figure stands on the Base tile', () => {
    const game = { ...createGame(defaultContent.config, 1), shopOffers: ['starter-move'] }
    const solo = game.players[0]!
    render(<BasePanel state={game} legal={[]} act={() => {}} />)
    expect(screen.getByText(/Buy a card while/).textContent).toMatch(/while your figure is on the/)
    cleanup()
    const coop = { ...game, current: 1, players: [solo, solo] }
    render(<BasePanel state={coop} legal={[]} act={() => {}} />)
    const hint = screen.getByText(/Buy a card while/).textContent ?? ''
    expect(hint).toMatch(/while Player 2's figure is on the/)
    expect(hint).not.toContain('your')
  })

  it('a Shop offer names its price in currency, not a bare number (Table 8)', () => {
    const game = { ...createGame(defaultContent.config, 1), shopOffers: ['haul'] }
    render(<BasePanel state={game} legal={[]} act={() => {}} />)
    expect(screen.getByText('Cost 3 currency')).toBeTruthy()
  })
})

describe('the Training Ground track (rules 10.8, 11.6)', () => {
  it('is labelled "Training Ground" and says what Training I opens until it is bought', () => {
    const game = createGame(defaultContent.config, 1)
    const { unmount } = render(<BasePanel state={game} legal={[]} act={() => {}} />)
    expect(screen.getByText('Training Ground')).toBeTruthy()
    expect(screen.getByTestId('training-closed').textContent).toBe(
      'The Training Ground opens when you buy the Training I upgrade. Then, at the end of rounds 2, 4, 6 and so on, you look at 2 new Skills plus your pool and keep 1. The Skills you do not keep go to your pool. Later drafts offer them again.',
    )
    unmount()
    render(<BasePanel state={{ ...game, upgrades: ['training-1'] }} legal={[]} act={() => {}} />)
    expect(screen.queryByTestId('training-closed')).toBeNull()
  })

  it('sits under the Training Ground tiers, not after the Shop track or the panel notes', () => {
    const game = createGame(defaultContent.config, 1)
    const { unmount } = render(<BasePanel state={game} legal={[]} act={() => {}} />)
    const track = screen.getByText('Training Ground').parentElement
    const closed = screen.getByTestId('training-closed')
    expect(closed.parentElement).toBe(track)
    expect(closed.previousElementSibling?.tagName).toBe('OL')
    expect(screen.getByText('Shop').parentElement?.contains(closed)).toBe(false)
    unmount()
    render(<BasePanel state={{ ...game, upgrades: ['training-1'] }} legal={[]} act={() => {}} />)
    expect(screen.getByTestId('training-next').parentElement).toBe(
      screen.getByText('Training Ground').parentElement,
    )
  })

  it('once open, names the round whose end holds the next Skill draft', () => {
    const game = { ...createGame(defaultContent.config, 1), upgrades: ['training-1'] }
    const id = game.players[0]?.id ?? ''
    const line = (state: GameState) => {
      const { unmount } = render(<BasePanel state={state} legal={[]} act={() => {}} />)
      const text = screen.getByTestId('training-next').textContent
      unmount()
      return text
    }
    expect(line(game)).toBe('Next Skill draft: at the end of round 2.')
    expect(line({ ...game, round: 2 })).toBe(
      'Next Skill draft: at the end of this round (round 2).',
    )
    expect(line({ ...game, round: 2, draftedPlayers: [id] })).toBe(
      'Next Skill draft: at the end of round 4.',
    )
  })
})

describe('the Base panel buttons, tiers and Shop offers (16.3; rules 11.2, 11.4)', () => {
  it('each upgrade Buy button hands over its own action', () => {
    const act = vi.fn()
    render(<BasePanel state={building(0, 1)} legal={legal} act={act} />)
    fireEvent.click(screen.getByRole('button', { name: 'Buy Training I (3 materials)' }))
    expect(act).toHaveBeenLastCalledWith(legal[1])
    fireEvent.click(screen.getByRole('button', { name: 'Buy Shop I (4 materials)' }))
    expect(act).toHaveBeenLastCalledWith(legal[0])
    expect(act).toHaveBeenCalledTimes(2)
  })

  it('lists each track tier I to III, a bought tier reading "bought" with the bought class', () => {
    const game = { ...createGame(defaultContent.config, 1), upgrades: ['shop-1'] }
    const { container } = render(<BasePanel state={game} legal={[]} act={() => {}} />)
    const section = container.querySelector('section')
    expect(section?.className).toBe(styles.panel)
    const tracks = [...container.querySelectorAll(`.${styles.track}`)]
    expect(tracks.map((t) => t.querySelector(`.${styles.trackName}`)?.textContent)).toEqual([
      'Shop',
      'Training Ground',
    ])
    const shop = [...(tracks[0]?.querySelectorAll('li') ?? [])]
    expect(shop.map((li) => li.textContent)).toEqual([
      'Shop I: bought',
      'Shop II: out of reach',
      'Shop III: out of reach',
    ])
    expect(shop[0]?.className).toBe(`${styles.tier} ${styles.bought}`)
    expect(shop[1]?.className).toBe(`${styles.tier} `)
    expect(screen.getByTestId('training-closed').className).toBe(
      `${styles.muted} ${styles.trackNote}`,
    )
    expect(screen.getByTestId('milestone-progress').className).toBe(styles.milestoneProgress)
  })

  it('says how the Shop opens while it has no offers', () => {
    render(<BasePanel state={createGame(defaultContent.config, 1)} legal={[]} act={() => {}} />)
    expect(
      screen.getByText(
        'The Shop opens when you buy the Shop I upgrade. Its cards cost currency, which you get for defeating enemies, not materials.',
      ),
    ).toBeTruthy()
    expect(screen.queryByText(/Buy a card while/)).toBeNull()
  })

  it('an offer shows its name, price and effect, and its Buy button hands over its action', () => {
    const game = { ...createGame(defaultContent.config, 1), shopOffers: ['haul'] }
    const buy = { type: 'buyCard', card: 'haul' } as const
    const act = vi.fn()
    const { container } = render(<BasePanel state={game} legal={[buy]} act={act} />)
    const haul = defaultContent.cards.find((c) => c.id === 'haul')!
    expect(container.querySelector(`ul.${styles.offers}`)).toBeTruthy()
    const offer = container.querySelector(`li.${styles.offer}`)
    expect(offer?.querySelector('strong')?.textContent).toBe('Haul')
    expect(offer?.textContent).toContain(cardText(haul, game.config))
    expect(screen.queryByText(/Buy a card while/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Buy Haul' }))
    expect(act).toHaveBeenCalledWith(buy)
    expect(screen.queryByText(/The Shop opens when/)).toBeNull()
  })
})
