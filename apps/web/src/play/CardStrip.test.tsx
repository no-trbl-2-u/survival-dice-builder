import { defaultContent } from '@survival/content'
import { legalActions } from '@survival/engine'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import styles from './Play.module.css'
import { CardStrip, OptionChips, pressMove, stripCards } from './CardStrip.tsx'
import { forceEngagement } from './devEngage.ts'
import { newRun } from './run.ts'

afterEach(cleanup)

/** An engagement after its rolls, with a card that can be added. */
function usingDice() {
  const config = {
    ...defaultContent.config,
    combat: { ...defaultContent.config.combat, model: 'engage' as const },
  }
  const run = forceEngagement(
    newRun(config, 5),
    (s) => s.exchange?.step === 'assign' && legalActions(s).some((a) => a.type === 'playOption'),
  )
  if (!run) throw new Error('no engagement came up')
  return run.state
}

describe('CardStrip', () => {
  it('lists every card in hand with only its legal options now', () => {
    const state = usingDice()
    const legal = legalActions(state)
    const cards = stripCards(state, legal)
    expect(cards.length).toBe(state.players[state.current]?.hand.length)
    for (const c of cards)
      for (const a of c.plays) expect(legal.some((l) => JSON.stringify(l) === JSON.stringify(a)))
  })

  it('plays a 1-option card on a tap and asks for the option of a 2-option card', () => {
    const state = usingDice()
    const legal = legalActions(state)
    const act = vi.fn()
    const choose = vi.fn()
    render(
      <CardStrip
        state={state}
        legal={legal}
        act={act}
        felt={{ current: null }}
        choose={choose}
        onDrag={() => {}}
        pending={null}
      />,
    )
    const buttons = screen.getAllByRole('button')
    stripCards(state, legal).forEach((card, i) => {
      fireEvent.click(buttons[i]!)
      if (card.plays.length === 1) expect(act).toHaveBeenLastCalledWith(card.plays[0])
      if (card.plays.length > 1) expect(choose).toHaveBeenLastCalledWith(card.id)
    })
    expect(act.mock.calls.length + choose.mock.calls.length).toBeGreaterThan(0)
  })

  it('nudges the first playable card only while the nudge is on', () => {
    const state = usingDice()
    const legal = legalActions(state)
    const first = stripCards(state, legal).find((c) => c.plays.length > 0)!
    const props = {
      state,
      legal,
      act: () => {},
      felt: { current: null },
      choose: () => {},
      onDrag: () => {},
      pending: null,
    }
    const { container, rerender } = render(<CardStrip {...props} nudge={first.id} />)
    const nudged = container.querySelectorAll('[data-nudge]')
    expect(nudged).toHaveLength(1)
    expect(nudged[0]?.getAttribute('aria-label')).toMatch(new RegExp(`^Play ${first.def.name}`))
    rerender(<CardStrip {...props} nudge={null} />)
    expect(container.querySelectorAll('[data-nudge]')).toHaveLength(0)
  })

  it('touch: a sideways move never lifts a card; a mostly upward one does', () => {
    expect(pressMove(3, -2)).toBe('press')
    expect(pressMove(30, -5)).toBe('scroll')
    expect(pressMove(-30, 10)).toBe('scroll')
    expect(pressMove(10, 10)).toBe('scroll')
    expect(pressMove(4, -20)).toBe('drag')
  })

  it('touch: a sideways pointer move then release plays nothing', () => {
    const state = usingDice()
    const legal = legalActions(state)
    const act = vi.fn()
    const choose = vi.fn()
    render(
      <CardStrip
        state={state}
        legal={legal}
        act={act}
        felt={{ current: null }}
        choose={choose}
        onDrag={() => {}}
        pending={null}
      />,
    )
    const card = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-playable') !== null)!
    card.setPointerCapture = () => {}
    fireEvent.pointerDown(card, { button: 0, clientX: 100, clientY: 500, pointerId: 1 })
    fireEvent.pointerMove(card, { clientX: 160, clientY: 495, pointerId: 1 })
    expect(card.getAttribute('data-lifted')).toBeNull()
    fireEvent.pointerUp(card, { clientX: 160, clientY: 495, pointerId: 1 })
    expect(act).not.toHaveBeenCalled()
    expect(choose).not.toHaveBeenCalled()
  })
})

describe('the strip names whose hand it is (16.3)', () => {
  const name = (state: ReturnType<typeof usingDice>) => {
    const { container } = render(
      <CardStrip
        state={state}
        legal={legalActions(state)}
        act={() => {}}
        felt={{ current: null }}
        choose={() => {}}
        onDrag={() => {}}
        pending={null}
      />,
    )
    return container.querySelector('ul')?.getAttribute('aria-label')
  }

  it('reads "Your hand" solo', () => {
    expect(name(usingDice())).toBe('Your hand')
  })

  it('reads "Player 2\'s hand" on the second player\'s turn in co-op', () => {
    const state = usingDice()
    expect(name({ ...state, players: [state.players[0]!, state.players[0]!], current: 1 })).toBe(
      "Player 2's hand",
    )
  })
})

describe('the option chips name whose hand the card goes back to (16.3)', () => {
  const back = (seat: string | null) => {
    const card = stripCards(usingDice(), legalActions(usingDice())).find((c) => c.plays.length > 0)
    if (!card) throw new Error('no playable card')
    const { container } = render(
      <OptionChips card={card} act={() => {}} onDone={() => {}} seat={seat} />,
    )
    return container.querySelector('[aria-label^="Keep the card in"]')?.getAttribute('aria-label')
  }

  it('reads "your hand" solo', () => {
    expect(back(null)).toBe('Keep the card in your hand')
  })

  it('names the seat in co-op', () => {
    expect(back('Player 2')).toBe("Keep the card in Player 2's hand")
  })
})

describe('the strip draws each card by what it can do now', () => {
  /** The strip over the usingDice hand: Rest (2 options), Gather (1 of 2 live), Move (none). */
  function strip(overrides: Partial<Parameters<typeof CardStrip>[0]> = {}) {
    const state = usingDice()
    const props = {
      state,
      legal: legalActions(state),
      act: vi.fn(),
      felt: { current: null },
      choose: vi.fn(),
      onDrag: vi.fn(),
      pending: null,
      ...overrides,
    }
    return { ...render(<CardStrip {...props} />), props }
  }
  const card = (name: RegExp) => screen.getAllByRole('button', { name })[0]!

  it('names each card by its live options, or says it cannot be played', () => {
    const { container } = strip()
    expect(container.firstElementChild?.className).toBe(styles.cardStrip)
    expect(container.querySelector('ul')?.className).toBe(styles.cardStripList)
    expect(card(/^Play Rest/).getAttribute('aria-label')).toBe(
      'Play Rest: Heal 2 or Reroll all dice',
    )
    expect(card(/^Play Rest/).getAttribute('aria-disabled')).toBeNull()
    expect(card(/Gather/).getAttribute('aria-label')).toBe('Play Gather: Reroll 1 die')
    const move = card(/^Move/)
    expect(move.getAttribute('aria-label')).toBe('Move: cannot be played now')
    expect(move.getAttribute('aria-disabled')).toBe('true')
    expect(move.getAttribute('data-playable')).toBeNull()
    expect(move.className).toBe(styles.stripCard)
  })

  it('draws the band, the name and every option, marking the live ones', () => {
    strip()
    const gather = screen.getAllByRole('button', { name: /Gather/ })[0]!
    const [band, name, options] = [...gather.children]
    expect(band?.className).toBe(styles.stripBand)
    expect(band?.getAttribute('aria-hidden')).toBe('true')
    expect(name?.tagName).toBe('STRONG')
    expect(name?.className).toBe(styles.stripName)
    expect(name?.textContent).toBe('Gather')
    expect(options?.className).toBe(styles.stripOptions)
    const spans = [...(options?.children ?? [])]
    expect(spans.map((o) => o.textContent)).toEqual(['Engage', 'Reroll 1 die'])
    expect(spans.map((o) => o.getAttribute('data-live'))).toEqual([null, 'true'])
  })

  it('hides the card the felt is offering, and draws nothing for an empty hand', () => {
    const { container } = strip({ pending: 'c10' })
    const rest = container.querySelector('[aria-label^="Play Rest"]')
    expect(rest?.closest('li')?.hidden).toBe(true)
    expect(card(/Reroll 1 die/).closest('li')?.hidden).toBe(false)
    cleanup()
    const state = usingDice()
    const empty = {
      ...state,
      players: state.players.map((p, i) => (i === state.current ? { ...p, hand: [] } : p)),
    }
    expect(strip({ state: empty, legal: legalActions(empty) }).container.innerHTML).toBe('')
  })

  it('keeps the long-press menu off a card', () => {
    strip()
    expect(fireEvent.contextMenu(card(/^Play Rest/))).toBe(false)
  })

  it('calls back once a card finishes its nudge, and never nudges a card it cannot play', () => {
    const onNudged = vi.fn()
    const { container } = strip({ nudge: 'c10', onNudged })
    const rest = card(/^Play Rest/)
    /**
     * jsdom has no AnimationEvent, so React listens for the prefixed name and the event init
     * drops animationName: build the event by hand.
     */
    const end = (animationName: string) => {
      const e = new Event('webkitAnimationEnd', { bubbles: true })
      Object.defineProperty(e, 'animationName', { value: animationName })
      fireEvent(rest, e)
    }
    end('other')
    expect(onNudged).not.toHaveBeenCalled()
    end('_nudge_1a2b')
    expect(onNudged).toHaveBeenCalledTimes(1)
    cleanup()
    strip({ nudge: 'c4' })
    expect(container.ownerDocument.querySelectorAll('[data-nudge]')).toHaveLength(0)
  })
})

describe('dragging a card onto the felt plays it', () => {
  /** A felt over the top 300 px of a 400 px wide screen; the hand sits at y = 500. */
  function strip() {
    const felt = document.createElement('div')
    felt.getBoundingClientRect = () =>
      ({ left: 0, right: 400, top: 0, bottom: 300, width: 400, height: 300 }) as DOMRect
    const state = usingDice()
    const props = {
      state,
      legal: legalActions(state),
      act: vi.fn(),
      felt: { current: felt },
      choose: vi.fn(),
      onDrag: vi.fn(),
      pending: null,
    }
    render(<CardStrip {...props} />)
    for (const b of screen.getAllByRole('button')) b.setPointerCapture = () => {}
    return props
  }
  const card = (name: RegExp) => screen.getAllByRole('button', { name })[0]!
  const down = (b: HTMLElement, button = 0) =>
    fireEvent.pointerDown(b, { button, clientX: 100, clientY: 500, pointerId: 1 })
  const to = (b: HTMLElement, x: number, y: number) =>
    fireEvent.pointerMove(b, { clientX: x, clientY: y, pointerId: 1 })
  const up = (b: HTMLElement, x: number, y: number) =>
    fireEvent.pointerUp(b, { clientX: x, clientY: y, pointerId: 1 })

  it('lifts the card, marks it over the felt, plays it on release and drops the click', () => {
    const { act, onDrag } = strip()
    const gather = card(/Reroll 1 die/)
    down(gather)
    to(gather, 104, 420)
    expect(gather.getAttribute('data-lifted')).toBe('drag')
    expect(gather.style.transform).toBe('translate(4px, -80px) rotate(-4deg)')
    expect(onDrag).toHaveBeenLastCalledWith('drag')
    to(gather, 100, 100)
    expect(gather.getAttribute('data-lifted')).toBe('over')
    expect(onDrag).toHaveBeenLastCalledWith('over')
    up(gather, 100, 100)
    expect(act).toHaveBeenCalledTimes(1)
    expect(act).toHaveBeenLastCalledWith({ type: 'playOption', card: 'c8', option: 1 })
    expect(onDrag).toHaveBeenLastCalledWith('none')
    expect(gather.getAttribute('data-lifted')).toBeNull()
    expect(gather.style.transform).toBe('')
    fireEvent.click(gather)
    expect(act).toHaveBeenCalledTimes(1)
  })

  it('asks for the option of a 2-option card dropped on the felt', () => {
    const { act, choose } = strip()
    const rest = card(/^Play Rest/)
    down(rest)
    to(rest, 100, 100)
    up(rest, 100, 100)
    expect(choose).toHaveBeenCalledWith('c10')
    expect(act).not.toHaveBeenCalled()
  })

  it('plays nothing for a card released off the felt', () => {
    const { act, onDrag } = strip()
    const gather = card(/Reroll 1 die/)
    down(gather)
    to(gather, 100, 400)
    up(gather, 100, 400)
    expect(act).not.toHaveBeenCalled()
    expect(onDrag).toHaveBeenLastCalledWith('none')
    expect(gather.getAttribute('data-lifted')).toBeNull()
  })

  it('puts the card back when the pointer is cancelled', () => {
    const { act, onDrag } = strip()
    const gather = card(/Reroll 1 die/)
    down(gather)
    to(gather, 100, 100)
    fireEvent.pointerCancel(gather, { pointerId: 1 })
    expect(gather.getAttribute('data-lifted')).toBeNull()
    expect(onDrag).toHaveBeenLastCalledWith('none')
    up(gather, 100, 100)
    expect(act).not.toHaveBeenCalled()
  })

  it('never lifts a card it cannot play, or one pressed with another button', () => {
    const { onDrag } = strip()
    const move = card(/^Move/)
    down(move)
    to(move, 100, 100)
    expect(move.getAttribute('data-lifted')).toBeNull()
    const gather = card(/Reroll 1 die/)
    down(gather, 2)
    to(gather, 100, 100)
    expect(gather.getAttribute('data-lifted')).toBeNull()
    expect(onDrag).not.toHaveBeenCalled()
  })

  it('keeps a press that went sideways from lifting, even when it then goes up', () => {
    const { onDrag } = strip()
    const gather = card(/Reroll 1 die/)
    down(gather)
    to(gather, 160, 495)
    to(gather, 160, 100)
    expect(gather.getAttribute('data-lifted')).toBeNull()
    expect(onDrag).not.toHaveBeenCalled()
  })

  it('plays a tapped card once: a press that never moved still counts as a click', () => {
    const { act } = strip()
    const gather = card(/Reroll 1 die/)
    down(gather)
    up(gather, 100, 500)
    fireEvent.click(gather)
    expect(act).toHaveBeenCalledTimes(1)
  })
})

describe('the option chips offer each live option and a way back', () => {
  const rest = () => stripCards(usingDice(), legalActions(usingDice())).find((c) => c.id === 'c10')!

  it('draws the chips under the card name, focused on the first', () => {
    const { container } = render(<OptionChips card={rest()} act={() => {}} onDone={() => {}} />)
    const group = screen.getByRole('group', { name: 'Play Rest as' })
    expect(group.className).toBe(styles.optionChips)
    const name = group.querySelector('strong')
    expect(name?.className).toBe(styles.optionChipsName)
    expect(name?.textContent).toBe('Rest')
    const chips = [...container.querySelectorAll('[data-chip]')]
    expect(chips.map((c) => c.textContent)).toEqual(['Heal 2', 'Reroll all dice'])
    for (const c of chips) {
      expect(c.className).toBe(styles.primary)
      expect(c.getAttribute('type')).toBe('button')
    }
    expect(document.activeElement).toBe(chips[0])
    const back = screen.getByRole('button', { name: 'Keep the card in your hand' })
    expect(back.className).toBe(styles.optionChipsBack)
    expect(back.textContent).toBe('×')
  })

  it('closes the chips, then plays the chosen option', () => {
    const calls: string[] = []
    const act = vi.fn(() => calls.push('act'))
    const onDone = vi.fn(() => calls.push('done'))
    render(<OptionChips card={rest()} act={act} onDone={onDone} />)
    fireEvent.click(screen.getByRole('button', { name: 'Reroll all dice' }))
    expect(act).toHaveBeenCalledWith({ type: 'playOption', card: 'c10', option: 1 })
    expect(calls).toEqual(['done', 'act'])
  })

  it('closes the chips without playing when the player keeps the card', () => {
    const act = vi.fn()
    const onDone = vi.fn()
    render(<OptionChips card={rest()} act={act} onDone={onDone} />)
    fireEvent.click(screen.getByRole('button', { name: 'Keep the card in your hand' }))
    expect(onDone).toHaveBeenCalledTimes(1)
    expect(act).not.toHaveBeenCalled()
  })
})
