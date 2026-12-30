import { defaultContent, type GameConfig } from '@survival/content'
import { createGame } from '@survival/engine'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PlayerPanel } from './PlayerPanel.tsx'

afterEach(cleanup)

const heading = () =>
  (screen.getByRole('heading', { level: 2 }).textContent ?? '').replace(/\s+/g, ' ')
const shared = () => (screen.getByTestId('shared-level').textContent ?? '').replace(/\s+/g, ' ')

describe('PlayerPanel', () => {
  it('16.3 names the region by its heading: "You" solo, not a fixed "Players"', () => {
    render(<PlayerPanel state={createGame(defaultContent.config, 1)} />)
    expect(heading()).toBe('You')
    expect(screen.getByRole('region', { name: 'You' })).toBeTruthy()
    expect(screen.queryByRole('region', { name: 'Players' })).toBeNull()
  })

  it('8.5 shows the experience the next level needs', () => {
    render(<PlayerPanel state={createGame(defaultContent.config, 1)} />)
    expect(shared()).toBe('Level 1 · experience 0 (level 2 at 3)')
  })

  it('8.5 names the next level and its experience total, not a bare "/ total"', () => {
    const state = createGame(defaultContent.config, 1)
    render(<PlayerPanel state={{ ...state, level: 2, experience: 3 }} />)
    expect(shared()).toBe('Level 2 · experience 3 (level 3 at 9)')
    expect(shared()).not.toMatch(/experience 3 \/ /)
  })

  it('18.1 at the maximum level names it and drops the next-level target', () => {
    const config: GameConfig = {
      ...defaultContent.config,
      options: { ...defaultContent.config.options, maxLevel: 1 },
    }
    render(<PlayerPanel state={createGame(config, 1)} />)
    expect(shared()).toBe('Level 1 (maximum) · experience 0')
    expect(shared()).not.toContain('(level 2 at')
  })

  it('row 17 with a level per elite spawn the experience has no level target', () => {
    const config: GameConfig = {
      ...defaultContent.config,
      experience: { ...defaultContent.config.experience, levelPerEliteSpawn: true },
    }
    render(<PlayerPanel state={createGame(config, 1)} />)
    expect(shared()).toBe('Level 1 · experience 0')
    expect(shared()).not.toContain('(maximum)')
  })
})

describe('PlayerPanel heading', () => {
  it('16.3 names only the seat, leaving base health to the Base panel', () => {
    render(<PlayerPanel state={createGame(defaultContent.config, 1)} />)
    expect(heading()).toBe('You')
    expect(screen.getByRole('region', { name: 'You' }).textContent).not.toMatch(/base/i)
  })

  it('16.3 reads "Players" in co-op', () => {
    render(
      <PlayerPanel state={createGame(defaultContent.config, 2, defaultContent, { players: 2 })} />,
    )
    expect(heading()).toBe('Players')
  })
})

describe('PlayerPanel Skills', () => {
  it('7.8 lists each player Skill with its faces and its range, outside an exchange', () => {
    const state = createGame(defaultContent.config, 1)
    expect(state.exchange).toBeFalsy()
    render(<PlayerPanel state={state} />)
    const panel = screen.getByTestId('player-panel')
    const items = panel.querySelectorAll('li')
    const skills = state.players[0]?.skills ?? []
    expect(skills.length).toBeGreaterThan(0)
    expect(items).toHaveLength(skills.length)
    const first = defaultContent.skills.find((s) => s.id === skills[0])
    expect(first).toBeDefined()
    expect(items[0]?.textContent).toContain(`${first?.name}:`)
    expect(items[0]?.querySelectorAll('[role="img"]')).toHaveLength(first?.faces.length ?? -1)
    const attack = skills
      .map((id) => defaultContent.skills.find((s) => s.id === id))
      .find((s) => s?.effect.kind === 'damage')
    if (attack) expect(panel.textContent).toMatch(/within \d+ hex/)
  })

  it('16.3 shows every seat its own Skills in co-op', () => {
    const state = createGame(defaultContent.config, 2, defaultContent, { players: 2 })
    render(<PlayerPanel state={state} />)
    const total = state.players.reduce((n, p) => n + p.skills.length, 0)
    expect(screen.getByTestId('player-panel').querySelectorAll('li')).toHaveLength(total)
  })
})

describe('PlayerPanel edges that survive mutation', () => {
  /** A solo run whose player has distinct numbers on every track. */
  const solo = () => {
    const state = createGame(defaultContent.config, 1)
    const p = state.players[0]
    if (!p) throw new Error('no player')
    const player = { ...p, health: 6, maxHealth: 9, guard: 2, dice: 4, materials: 5, currency: 7 }
    return { ...state, players: [player] }
  }
  const coop = () => {
    const state = createGame(defaultContent.config, 2, defaultContent, { players: 2 })
    return { ...state, current: 1 }
  }
  const stats = () =>
    [...screen.getByTestId('player-panel').querySelectorAll('dl > div')].map((row) => ({
      label: (row.querySelector('dt')?.textContent ?? '').trim(),
      value: row.querySelector('dd')?.textContent,
      icon: row.querySelector('svg')?.getAttribute('data-icon'),
      dtClass: row.querySelector('svg')?.getAttribute('class') ?? '',
      ddClass: row.querySelector('dd')?.getAttribute('class') ?? '',
    }))

  it('16.3 reads each track as its own number, with its own icon', () => {
    render(<PlayerPanel state={solo()} />)
    expect(stats().map(({ label, value, icon }) => [label, value, icon])).toEqual([
      ['Health', '6 / 9', 'health'],
      ['Guard', '2', 'guard'],
      ['Action dice', '4', 'face-star'],
      ['Materials', '5', 'materials'],
      ['Currency', '7', 'currency'],
    ])
  })

  it('colours the coloured tracks in both the icon and the number, and leaves the dice plain', () => {
    render(<PlayerPanel state={solo()} />)
    const rows = stats()
    for (const row of rows.filter((r) => r.label !== 'Action dice')) {
      expect(row.ddClass).not.toBe('')
      expect(row.dtClass).toBe(row.ddClass)
    }
    expect(new Set(rows.map((r) => r.ddClass)).size).toBe(5)
    expect(rows.find((r) => r.label === 'Action dice')?.ddClass).toBe('')
  })

  it('14.2 a knocked-out player reads "Knocked out", not a health count', () => {
    const state = solo()
    const p = state.players[0]
    if (!p) throw new Error('no player')
    render(<PlayerPanel state={{ ...state, players: [{ ...p, health: 0, knockedOut: true }] }} />)
    expect(stats()[0]?.value).toBe('Knocked out')
  })

  it('16.3 in co-op names each seat with its hand and deck, and marks whose turn it is', () => {
    const state = coop()
    render(<PlayerPanel state={state} />)
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    const [a, b] = state.players
    expect(titles).toEqual([
      `Player 1 · hand ${a?.hand.length} · deck ${a?.deck.length}`,
      `Player 2 — turn · hand ${b?.hand.length} · deck ${b?.deck.length}`,
    ])
    expect(a?.hand.length).not.toBe(a?.deck.length)
    const cards = screen.getByTestId('player-panel').children
    expect(cards[0]?.getAttribute('aria-current')).toBeNull()
    expect(cards[1]?.getAttribute('aria-current')).toBe('true')
    expect(cards[1]?.className).not.toBe(cards[0]?.className)
  })

  it('a solo run has no seat heading and no turn mark', () => {
    render(<PlayerPanel state={solo()} />)
    expect(screen.queryAllByRole('heading', { level: 3 })).toHaveLength(0)
    const card = screen.getByTestId('player-panel').children[0]
    expect(card?.getAttribute('aria-current')).toBeNull()
  })

  it('marks the level as risen only above level 1', () => {
    const state = solo()
    const { rerender } = render(<PlayerPanel state={state} />)
    const span = () => screen.getByTestId('shared-level').querySelector('span')
    expect(span()?.getAttribute('class')).toBeNull()
    rerender(<PlayerPanel state={{ ...state, level: 2 }} />)
    expect(span()?.getAttribute('class')).not.toBeNull()
  })

  it('7.8 names each Skill face to screen readers and on hover, with its own icon', () => {
    const state = solo()
    render(<PlayerPanel state={state} />)
    const id = state.players[0]?.skills[0]
    const skill = defaultContent.skills.find((s) => s.id === id)
    const slots = [
      ...(screen
        .getByTestId('player-panel')
        .querySelector('li')
        ?.querySelectorAll('[role="img"]') ?? []),
    ]
    expect(slots.map((s) => s.getAttribute('aria-label'))).toEqual(skill?.faces)
    expect(slots.map((s) => s.getAttribute('title'))).toEqual(skill?.faces)
    expect(slots.map((s) => s.querySelector('svg')?.getAttribute('data-icon'))).toEqual(
      skill?.faces.map((f) => `face-${f.toLowerCase()}`),
    )
    expect(screen.getByTestId('player-panel').textContent).toContain('Skills')
  })

  it('7.8 words a Skill effect for the run combat model', () => {
    const ignore = defaultContent.skills.find((s) => s.effect.kind === 'ignoreHit')
    if (!ignore) throw new Error('no ignoreHit Skill')
    const state = solo()
    const p = state.players[0]
    if (!p) throw new Error('no player')
    render(<PlayerPanel state={{ ...state, players: [{ ...p, skills: [ignore.id] }] }} />)
    const item = screen.getByTestId('player-panel').querySelector('li')?.textContent ?? ''
    expect(item).toContain('this engagement')
    expect(item).not.toContain('this exchange')
  })

  it('a player with no Skills shows no Skills list', () => {
    const state = solo()
    const p = state.players[0]
    if (!p) throw new Error('no player')
    render(<PlayerPanel state={{ ...state, players: [{ ...p, skills: [] }] }} />)
    const panel = screen.getByTestId('player-panel')
    expect(panel.querySelector('ul')).toBeNull()
    expect(panel.textContent).not.toContain('Skills')
  })
})
