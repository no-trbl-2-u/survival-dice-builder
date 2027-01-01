import { defaultContent, draftTitle } from '@survival/content'
import { createGame } from '@survival/engine'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DecisionDialog } from './DecisionDialog.tsx'
import { skillText } from './effectText.ts'
import styles from './Play.module.css'

afterEach(cleanup)

describe('DecisionDialog', () => {
  it('names starter returns by card and text, says why, and hides engine ids', () => {
    const state = createGame(defaultContent.config, 1)
    const player = state.players[state.current]!
    const owned = [...player.deck, ...player.discard]
    const first = owned[0]!
    const def = defaultContent.cards.find((c) => c.id === first.def)!
    const copies = owned.filter((c) => c.def === first.def)
    render(
      <DecisionDialog
        state={state}
        legal={copies.map((c) => ({ type: 'returnStarter', card: c.id }))}
        act={() => {}}
      />,
    )
    expect(screen.getByText(/leaves your deck for good/)).toBeTruthy()
    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(1)
    expect(buttons[0]!.textContent).toContain(`Return ${def.name}`)
    expect(buttons[0]!.textContent).toContain('Prepare:')
    expect(buttons[0]!.textContent).not.toContain(first.id)
  })

  it('says unkept Skills go to the pool only when the config pools them', () => {
    const skills = defaultContent.skills.slice(0, 2).map((s) => s.id)
    const legal = skills.map((skill) => ({ type: 'draftSkill' as const, skill }))
    const state = createGame(defaultContent.config, 1)
    const { unmount } = render(
      <DecisionDialog
        state={{
          ...state,
          config: { ...state.config, draft: { ...state.config.draft, unpicked: 'pool' } },
        }}
        legal={legal}
        act={() => {}}
      />,
    )
    expect(screen.getByText(/do not keep go to your pool/)).toBeTruthy()
    unmount()
    render(
      <DecisionDialog
        state={{
          ...state,
          config: { ...state.config, draft: { ...state.config.draft, unpicked: 'supply' } },
        }}
        legal={legal}
        act={() => {}}
      />,
    )
    expect(screen.queryByText(/do not keep go to your pool/)).toBeNull()
  })

  it('names the seat in co-op and speaks to "you" solo', () => {
    const coop = {
      ...createGame(defaultContent.config, 1, defaultContent, { players: 3 }),
      current: 1,
    }
    const player = coop.players[1]!
    const owned = [...player.deck, ...player.discard]
    const first = owned.find((c) => owned.filter((o) => o.def === c.def).length > 1)!
    const copies = owned.filter((c) => c.def === first.def)
    const legal = copies.map((c) => ({ type: 'returnStarter' as const, card: c.id }))
    const { unmount } = render(<DecisionDialog state={coop} legal={legal} act={() => {}} />)
    expect(screen.getByRole('dialog', { name: /^Player 2 Return a starter card$/ })).toBeTruthy()
    expect(screen.getByRole('button').textContent).toContain(`(Player 2 has ${copies.length})`)
    expect(
      screen.getByText(
        "Player 2 bought a card, so a starter card leaves Player 2's deck for good.",
      ),
    ).toBeTruthy()
    expect(screen.queryByText(/\byou(r)?\b/i)).toBeNull()
    unmount()
    const solo = createGame(defaultContent.config, 1)
    const own = [...solo.players[0]!.deck, ...solo.players[0]!.discard]
    const twin = own.find((c) => own.filter((o) => o.def === c.def).length > 1)!
    render(
      <DecisionDialog
        state={solo}
        legal={own
          .filter((c) => c.def === twin.def)
          .map((c) => ({ type: 'returnStarter' as const, card: c.id }))}
        act={() => {}}
      />,
    )
    expect(screen.getByRole('dialog', { name: /^Return a starter card$/ })).toBeTruthy()
    expect(screen.getByRole('button').textContent).toContain('(you have')
    expect(screen.getByText(/leaves your deck for good/)).toBeTruthy()
  })

  it("marks a co-op seat's pooled draft options as theirs", () => {
    const skill = defaultContent.skills[0]!.id
    const coop = {
      ...createGame(defaultContent.config, 1, defaultContent, { players: 2 }),
      current: 1,
    }
    const state = {
      ...coop,
      draft: {
        player: coop.players[1]!.id,
        level: '1',
        options: [skill],
        kept: null,
        fromPool: [skill],
      },
    }
    render(<DecisionDialog state={state} legal={[{ type: 'draftSkill', skill }]} act={() => {}} />)
    expect(screen.getByRole('button').textContent).toContain("(from Player 2's pool)")
    expect(
      screen.getByText(
        "The Skills Player 2 does not keep go to Player 2's pool. Later drafts offer them again.",
      ),
    ).toBeTruthy()
  })

  it('names the seat in the co-op replace help line (11.9)', () => {
    const [old, kept] = defaultContent.skills
    const coop = {
      ...createGame(defaultContent.config, 1, defaultContent, { players: 2 }),
      current: 1,
    }
    render(
      <DecisionDialog
        state={{
          ...coop,
          draft: { player: coop.players[1]!.id, level: '1', options: [], kept: kept!.id },
        }}
        legal={[{ type: 'replaceSkill', skill: old!.id }]}
        act={() => {}}
      />,
    )
    expect(
      screen.getByText('The Skill Player 2 replaces goes to the bottom of its supply.'),
    ).toBeTruthy()
    expect(screen.getByRole('heading').textContent).toMatch(
      /^Player 2's \d+ draft slots are full: /,
    )
    expect(screen.queryByText(/\byou(r)?\b/i)).toBeNull()
  })

  it('labels each draft option "Keep <Skill>", as the title and banner say', () => {
    const def = defaultContent.skills[0]!
    const state = createGame(defaultContent.config, 1)
    render(
      <DecisionDialog
        state={state}
        legal={[{ type: 'draftSkill', skill: def.id }]}
        act={() => {}}
      />,
    )
    const label = screen.getByRole('button').textContent ?? ''
    expect(label.startsWith(`Keep ${def.name} (${def.faces.join(' + ')})`)).toBe(true)
    expect(label).not.toMatch(/^Draft/)
  })

  it('says where a replaced Skill goes, only when the kept Skill needs a slot (11.9)', () => {
    const [old, kept] = defaultContent.skills
    const state = createGame(defaultContent.config, 1)
    const { unmount } = render(
      <DecisionDialog
        state={{
          ...state,
          draft: { player: state.players[0]!.id, level: '1', options: [], kept: kept!.id },
        }}
        legal={[{ type: 'replaceSkill', skill: old!.id }]}
        act={() => {}}
      />,
    )
    expect(screen.getByText('The Skill you replace goes to the bottom of its supply.')).toBeTruthy()
    expect(screen.getByRole('button').textContent).toContain(`Replace ${old!.name}`)
    unmount()
    render(
      <DecisionDialog
        state={state}
        legal={[{ type: 'draftSkill', skill: kept!.id }]}
        act={() => {}}
      />,
    )
    expect(screen.queryByText(/bottom of its supply/)).toBeNull()
  })

  it('is a modal over a backdrop, titled for the draft, with focus on its first choice', () => {
    const [a, b] = defaultContent.skills
    const state = createGame(defaultContent.config, 1)
    const { container } = render(
      <DecisionDialog
        state={state}
        legal={[a!, b!].map((s) => ({ type: 'draftSkill' as const, skill: s.id }))}
        act={() => {}}
      />,
    )
    expect(container.firstElementChild?.className).toBe(styles.backdrop)
    const dialog = screen.getByRole('dialog', { name: draftTitle() })
    expect(dialog.className).toBe(styles.dialog)
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(screen.getByRole('heading').textContent).toBe(draftTitle())
    const buttons = screen.getAllByRole('button')
    expect(document.activeElement).toBe(buttons[0])
  })

  it('reveals the draft options one after another', () => {
    const skills = defaultContent.skills.slice(0, 3)
    const state = createGame(defaultContent.config, 1)
    render(
      <DecisionDialog
        state={state}
        legal={skills.map((s) => ({ type: 'draftSkill' as const, skill: s.id }))}
        act={() => {}}
      />,
    )
    const items = screen.getAllByRole('listitem')
    expect(items.map((li) => li.className)).toEqual(skills.map(() => styles.reveal))
    expect(items.map((li) => li.style.animationDelay)).toEqual(['0ms', '120ms', '240ms'])
  })

  it('prints each Skill effect after its Keep and Replace label', () => {
    const [old, kept] = defaultContent.skills
    const state = createGame(defaultContent.config, 1)
    const effect = (s: typeof old) => `: ${skillText(s!.effect, state.config.combat.model)}`
    const { unmount } = render(
      <DecisionDialog
        state={state}
        legal={[{ type: 'draftSkill', skill: kept!.id }]}
        act={() => {}}
      />,
    )
    expect(screen.getByRole('button').textContent).toBe(
      `Keep ${kept!.name} (${kept!.faces.join(' + ')})${effect(kept)}`,
    )
    unmount()
    render(
      <DecisionDialog
        state={{
          ...state,
          draft: { player: state.players[0]!.id, level: '1', options: [], kept: kept!.id },
        }}
        legal={[{ type: 'replaceSkill', skill: old!.id }]}
        act={() => {}}
      />,
    )
    expect(screen.getByRole('button').textContent).toBe(`Replace ${old!.name}${effect(old)}`)
  })

  it("marks a solo run's pooled draft option as from your pool", () => {
    const skill = defaultContent.skills[0]!.id
    const solo = createGame(defaultContent.config, 1)
    const state = {
      ...solo,
      draft: {
        player: solo.players[0]!.id,
        level: '1',
        options: [skill],
        kept: null,
        fromPool: [skill],
      },
    }
    render(<DecisionDialog state={state} legal={[{ type: 'draftSkill', skill }]} act={() => {}} />)
    expect(screen.getByRole('button').textContent).toContain(' (from your pool)')
  })

  it('counts copies only for a starter card held more than once', () => {
    const state = createGame(defaultContent.config, 1)
    const owned = [...state.players[0]!.deck, ...state.players[0]!.discard]
    const single = owned.find((c) => owned.filter((o) => o.def === c.def).length === 1)
    expect(single).toBeDefined()
    render(
      <DecisionDialog
        state={state}
        legal={[{ type: 'returnStarter', card: single!.id }]}
        act={() => {}}
      />,
    )
    expect(screen.getByRole('button').textContent).not.toContain('you have')
  })

  it('hands each button its own action', () => {
    const [a, b] = defaultContent.skills
    const state = createGame(defaultContent.config, 1)
    const act = vi.fn()
    const drafts = [a!, b!].map((s) => ({ type: 'draftSkill' as const, skill: s.id }))
    const { unmount } = render(<DecisionDialog state={state} legal={drafts} act={act} />)
    fireEvent.click(screen.getAllByRole('button')[1]!)
    expect(act).toHaveBeenCalledExactlyOnceWith(drafts[1])
    unmount()
    act.mockClear()
    const replace = { type: 'replaceSkill' as const, skill: a!.id }
    const { unmount: drop } = render(
      <DecisionDialog
        state={{
          ...state,
          draft: { player: state.players[0]!.id, level: '1', options: [], kept: b!.id },
        }}
        legal={[replace]}
        act={act}
      />,
    )
    fireEvent.click(screen.getByRole('button'))
    expect(act).toHaveBeenCalledExactlyOnceWith(replace)
    drop()
    act.mockClear()
    const card = state.players[0]!.deck[0]!
    const ret = { type: 'returnStarter' as const, card: card.id }
    render(<DecisionDialog state={state} legal={[ret]} act={act} />)
    fireEvent.click(screen.getByRole('button'))
    expect(act).toHaveBeenCalledExactlyOnceWith(ret)
  })
})
