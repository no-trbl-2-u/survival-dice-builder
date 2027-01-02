import { defaultContent } from '@survival/content'
import { legalActions, type Action, type Exchange, type GameState } from '@survival/engine'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DiceTray, EnemyDice, enemyKindOf } from './DiceTray.tsx'
import { forceEngagement } from './devEngage.ts'
import styles from './Play.module.css'
import { newRun } from './run.ts'

afterEach(cleanup)

/** An engagement whose enemy dice are 1 grunt and 1 elite, showing every enemy face. */
function engagedState(): GameState {
  const config = {
    ...defaultContent.config,
    combat: { ...defaultContent.config.combat, model: 'engage' as const },
  }
  const run = forceEngagement(newRun(config, 5))
  if (!run?.state.exchange) throw new Error('no engagement came up')
  const { state } = run
  const enemies = [
    { id: 'g1', kind: 'grunt', health: 3, hex: { q: 9, r: 9 } },
    { id: 'x1', kind: 'elite', health: 6, hex: { q: 9, r: 8 } },
  ]
  const enemyDice = [
    { enemy: 'g1', face: 'hit' as const },
    { enemy: 'g1', face: 'miss' as const },
    { enemy: 'x1', face: 'special' as const },
  ]
  return {
    ...state,
    enemies: [...state.enemies, ...enemies],
    exchange: { ...state.exchange!, engage: { enemyDice } },
  }
}

describe('DiceTray enemy dice', () => {
  it('draws each enemy die as a black die with its face glyph, grunt and elite apart', () => {
    const state = engagedState()
    const { hitDamage, specialDamage } = state.config.combat.engage
    render(
      <DiceTray
        state={state}
        legal={legalActions(state)}
        act={() => {}}
        selected={[]}
        toggle={() => {}}
      />,
    )
    const hit = screen.getByLabelText(
      new RegExp(`^Enemy die of grunt, \\d+ hex(es)? [a-z-]+: Hit ${hitDamage}$`),
    )
    expect(hit.dataset.kind).toBe('grunt')
    expect(hit.querySelector('svg')?.dataset.icon).toBe('face-enemy-hit')
    expect(
      screen.getByLabelText(/^Enemy die of grunt, \d+ hex(es)? [a-z-]+: Miss$/).querySelector('svg')
        ?.dataset.icon,
    ).toBe('face-enemy-miss')
    const special = screen.getByLabelText(
      new RegExp(`^Enemy die of elite, \\d+ hex(es)? [a-z-]+: Special ${specialDamage}$`),
    )
    expect(special.dataset.kind).toBe('elite')
    expect(special.querySelector('svg')?.dataset.icon).toBe('face-enemy-special')
  })

  /** The engaged state with g1 defeated (gone) under the given `defeatedDice`. */
  const withDefeated = (defeatedDice: 'hit' | 'cancelled'): GameState => {
    const state = engagedState()
    return {
      ...state,
      config: {
        ...state.config,
        combat: {
          ...state.config.combat,
          engage: { ...state.config.combat.engage, defeatedDice },
        },
      },
      enemies: state.enemies.filter((e) => e.id !== 'g1'),
    }
  }
  const tray = (state: GameState) =>
    render(
      <DiceTray
        state={state}
        legal={legalActions(state)}
        act={() => {}}
        selected={[]}
        toggle={() => {}}
      />,
    )

  it('Combat v3 "cancelled": the die of a defeated enemy is marked and says so', () => {
    const state = withDefeated('cancelled')
    const { hitDamage } = state.config.combat.engage
    const { container, unmount } = tray(state)
    expect(container.querySelectorAll('[data-cancelled]')).toHaveLength(2)
    expect(
      screen.getByLabelText(
        `Enemy die of enemy: Hit ${hitDamage}, cancelled: its enemy was defeated`,
      ),
    ).toBeTruthy()
    unmount()
  })

  it('Combat v3 "hit" (default): nothing is marked', () => {
    const { container } = tray(withDefeated('hit'))
    expect(container.querySelectorAll('[data-cancelled]')).toHaveLength(0)
  })

  it('the result marks the dice of the enemies the engagement defeated', () => {
    const state = withDefeated('hit')
    const { hitDamage } = state.config.combat.engage
    const rolls = engagedState().exchange!.engage!.enemyDice
    const { container } = render(
      <EnemyDice state={state} heading={false} rolls={rolls} defeated={['g1']} />,
    )
    expect(container.querySelectorAll('[data-defeated]')).toHaveLength(2)
    const view = within(container)
    expect(
      view.getByLabelText(`Enemy die of enemy: Hit ${hitDamage}, its enemy was defeated`),
    ).toBeTruthy()
    expect(view.getAllByText('enemy, defeated')).toHaveLength(2)
    expect(
      view.getByLabelText(/^Enemy die of elite, \d+ hex(es)? [a-z-]+: Special \d+$/).dataset
        .defeated,
    ).toBeUndefined()
  })
})

describe('the Dice headings name whose dice they are (16.3)', () => {
  const headings = (state: GameState) => {
    const { container } = render(
      <DiceTray state={state} legal={[]} act={() => {}} selected={[]} toggle={() => {}} />,
    )
    return [...container.querySelectorAll('h2, h3')].map((h) => h.textContent)
  }

  it('reads "Your dice" solo', () => {
    const [title, enemy, own] = headings(engagedState())
    expect(title).toMatch(/^Your dice — roll \d+ of \d+/)
    expect(screen.getAllByRole('region', { name: title ?? '' }).length).toBeGreaterThan(0)
    expect(screen.queryAllByRole('region', { name: 'Dice' })).toHaveLength(0)
    expect(enemy).toMatch(/^Enemy dice/)
    expect(own).toBe('Your dice')
  })

  it('reads "Player 2\'s dice" on the second player\'s turn in co-op', () => {
    const state = engagedState()
    const coop = { ...state, players: [state.players[0]!, state.players[0]!], current: 1 }
    const [title, , own] = headings(coop)
    expect(title).toMatch(/^Player 2's dice — roll \d+ of \d+/)
    expect(own).toBe("Player 2's dice")
  })
})

describe('the enemy dice heading names whose engagement it is (16.3)', () => {
  const heading = (state: GameState) =>
    render(<EnemyDice state={state} />).container.querySelector('h3')?.textContent

  it('speaks to "you" solo', () => {
    const state = engagedState()
    expect(heading(state)).toBe(
      'Enemy dice from adjacent enemies (locked: they hit you after your Skills)',
    )
    expect(heading({ ...state, exchange: { ...state.exchange!, engage: { enemyDice: [] } } })).toBe(
      'Enemy dice: none (no enemy next to you)',
    )
  })

  it("names the seat on the second player's turn in co-op", () => {
    const state = engagedState()
    const coop = { ...state, players: [state.players[0]!, state.players[0]!], current: 1 }
    expect(heading(coop)).toBe(
      'Enemy dice from enemies next to Player 2 (locked: they hit Player 2 after the Skills)',
    )
    expect(heading({ ...coop, exchange: { ...coop.exchange!, engage: { enemyDice: [] } } })).toBe(
      'Enemy dice: none (no enemy next to Player 2)',
    )
  })
})

describe('the engagement dice list names whose dice they are (16.3)', () => {
  const name = (state: GameState) => {
    const { container } = render(
      <DiceTray
        state={state}
        legal={[]}
        act={() => {}}
        selected={[]}
        toggle={() => {}}
        enemyDice={false}
        controls={false}
        bare
      />,
    )
    return container.querySelector('ul')?.getAttribute('aria-label')
  }

  it('reads "Your dice" solo', () => {
    expect(name(engagedState())).toBe('Your dice')
  })

  it('reads "Player 2\'s dice" on the second player\'s turn in co-op', () => {
    const state = engagedState()
    expect(name({ ...state, players: [state.players[0]!, state.players[0]!], current: 1 })).toBe(
      "Player 2's dice",
    )
  })
})

describe('the all-placed note names whose dice they are (16.3)', () => {
  const note = (state: GameState, bare: boolean) => {
    const ex = state.exchange!
    const assignments = ex.dice.map((_, die) => ({
      die,
      skill: 's',
      use: 0,
      slot: die,
      asFace: 'Sword' as const,
    }))
    const placed = { ...state, exchange: { ...ex, assignments } }
    const { container } = render(
      <DiceTray
        state={placed}
        legal={[]}
        act={() => {}}
        selected={[]}
        toggle={() => {}}
        enemyDice={false}
        controls={false}
        bare={bare}
      />,
    )
    return within(container).getByText(/dice are on Skills\.$/).textContent
  }

  it('reads "All your dice" solo, in and out of the engagement window', () => {
    expect(note(engagedState(), false)).toBe('All your dice are on Skills.')
    expect(note(engagedState(), true)).toBe('All your dice are on Skills.')
  })

  it('reads "All Player 2\'s dice" on the second player\'s turn in co-op', () => {
    const state = engagedState()
    const coop = { ...state, players: [state.players[0]!, state.players[0]!], current: 1 }
    expect(note(coop, false)).toBe("All Player 2's dice are on Skills.")
    expect(note(coop, true)).toBe("All Player 2's dice are on Skills.")
  })
})

/** The engaged state as a plain exchange at `step`, with Sword (kept), Shield and Star dice. */
function trayState(step: Exchange['step'], extra: Partial<Exchange> = {}): GameState {
  const state = engagedState()
  // A plain exchange: the engagement's fields left out.
  const ex: Exchange = { ...state.exchange! }
  delete (ex as { engage?: unknown }).engage
  return {
    ...state,
    config: { ...state.config, combat: { ...state.config.combat, maxRolls: 4 } },
    exchange: {
      ...ex,
      step,
      rollsUsed: 1,
      rerollsLeft: 2,
      assignments: [],
      dice: [
        { face: 'Sword', kept: true },
        { face: 'Shield', kept: false },
        { face: 'Star', kept: false },
      ],
      ...extra,
    },
  }
}

const buttonTexts = (root: HTMLElement) =>
  within(root)
    .queryAllByRole('button')
    .map((b) => b.textContent)

describe('the dice tray while rolling', () => {
  const legal: Action[] = [
    { type: 'stopRolling' },
    { type: 'roll' },
    { type: 'toggleKeep', die: 0 },
    { type: 'toggleKeep', die: 1 },
  ]

  it('offers Release for a kept die, Keep for the others, then Stop rolling and Roll unkept dice', () => {
    const act = vi.fn()
    const { container } = render(
      <DiceTray
        state={trayState('roll')}
        legal={legal}
        act={act}
        selected={[]}
        toggle={() => {}}
      />,
    )
    expect(buttonTexts(container)).toEqual([
      'Release die 1',
      'Keep die 2',
      'Stop rolling',
      'Roll unkept dice',
    ])
    for (const b of within(container).getAllByRole('button'))
      expect(b.getAttribute('type')).toBe('button')
    fireEvent.click(screen.getByRole('button', { name: 'Release die 1' }))
    fireEvent.click(screen.getByRole('button', { name: 'Keep die 2' }))
    fireEvent.click(screen.getByRole('button', { name: 'Stop rolling' }))
    fireEvent.click(screen.getByRole('button', { name: 'Roll unkept dice' }))
    expect(act.mock.calls.map(([a]) => a)).toEqual([legal[2], legal[3], legal[0], legal[1]])
    expect(screen.getByRole('button', { name: 'Stop rolling' }).parentElement!.className).toBe(
      styles.row,
    )
  })

  it('titles the roll count from the state and the config, with no rerolls count', () => {
    const { container } = render(
      <DiceTray
        state={trayState('roll')}
        legal={legal}
        act={() => {}}
        selected={[]}
        toggle={() => {}}
      />,
    )
    const section = container.querySelector('section')!
    expect(section.className).toBe(styles.panel)
    expect(section.querySelector('h2')!.textContent).toBe('Your dice — roll 1 of 4')
    expect(container.querySelector('[data-testid="enemy-dice"]')).toBeNull()
    expect(container.querySelector('h3')).toBeNull()
  })

  it('labels each die by number and face, marks the kept one, and shows its face icon', () => {
    const { container } = render(
      <DiceTray
        state={trayState('roll')}
        legal={legal}
        act={() => {}}
        selected={[]}
        toggle={() => {}}
      />,
    )
    const kept = screen.getByLabelText('Die 1: Sword, kept')
    const loose = screen.getByLabelText('Die 2: Shield')
    expect(screen.getByLabelText('Die 3: Star')).toBeTruthy()
    expect(kept.className.split(' ')).toContain(styles.die)
    expect(kept.className.split(' ')).toContain(styles.kept)
    expect(loose.className.split(' ')).toContain(styles.die)
    expect(loose.className.split(' ')).not.toContain(styles.kept)
    expect(kept.querySelector('small')!.textContent).toBe('Sword')
    const icon = kept.querySelector('svg')!
    expect(icon.dataset.icon).toBe('face-sword')
    expect(icon.getAttribute('width')).toBe('1.6rem')
    const list = container.querySelector('ul')!
    expect(list.className).toBe(styles.dice)
    expect(list.querySelectorAll('li')).toHaveLength(3)
    expect(list.querySelector('li')!.className).toBe(styles.dieItem)
  })

  it('shows no buttons when the controls live elsewhere, beyond the per-die ones', () => {
    const { container } = render(
      <DiceTray
        state={trayState('roll')}
        legal={legal}
        act={() => {}}
        selected={[]}
        toggle={() => {}}
        controls={false}
      />,
    )
    expect(buttonTexts(container)).toEqual(['Release die 1', 'Keep die 2'])
  })
})

describe('the dice tray while rerolling', () => {
  it('offers Reroll per die and Stop rerolling, and titles the rerolls left', () => {
    const act = vi.fn()
    const legal: Action[] = [{ type: 'rerollDie', die: 1 }, { type: 'endReroll' }]
    const { container } = render(
      <DiceTray
        state={trayState('reroll')}
        legal={legal}
        act={act}
        selected={[]}
        toggle={() => {}}
      />,
    )
    expect(container.querySelector('h2')!.textContent).toBe(
      'Your dice — roll 1 of 4 · rerolls left 2',
    )
    expect(buttonTexts(container)).toEqual(['Reroll die 2', 'Stop rerolling'])
    fireEvent.click(screen.getByRole('button', { name: 'Reroll die 2' }))
    fireEvent.click(screen.getByRole('button', { name: 'Stop rerolling' }))
    expect(act.mock.calls.map(([a]) => a)).toEqual(legal)
  })
})

describe('the dice tray while placing dice on Skills', () => {
  const place = (die: number): Action => ({
    type: 'assignDie',
    die,
    skill: 's',
    use: 0,
    slot: 0,
    asFace: 'Sword',
  })
  const legal = [place(0), place(2)]

  it('offers Select or Unselect on each die that fits a Skill, pressed when selected', () => {
    const toggle = vi.fn()
    const { container } = render(
      <DiceTray
        state={trayState('assign')}
        legal={legal}
        act={() => {}}
        selected={[0]}
        toggle={toggle}
      />,
    )
    expect(buttonTexts(container)).toEqual(['Unselect', 'Select'])
    const unselect = screen.getByRole('button', { name: 'Unselect die 1' })
    const select = screen.getByRole('button', { name: 'Select die 3' })
    expect(unselect.getAttribute('aria-pressed')).toBe('true')
    expect(select.getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(unselect)
    fireEvent.click(select)
    expect(toggle.mock.calls).toEqual([[0], [2]])
    expect(screen.getByLabelText('Die 1: Sword, kept').className.split(' ')).toContain(
      styles.selected,
    )
    expect(screen.getByLabelText('Die 3: Star').className.split(' ')).not.toContain(styles.selected)
  })

  it('offers no Select outside the assign step', () => {
    const { container } = render(
      <DiceTray
        state={trayState('roll')}
        legal={legal}
        act={() => {}}
        selected={[]}
        toggle={() => {}}
      />,
    )
    expect(buttonTexts(container)).toEqual([])
  })

  it('takes a die on a Skill out of the tray, and notes nothing until all are placed', () => {
    const on = { skill: 's', use: 0, slot: 0, asFace: 'Sword' as const }
    const { container } = render(
      <DiceTray
        state={trayState('assign', { assignments: [{ die: 1, ...on }] })}
        legal={legal}
        act={() => {}}
        selected={[]}
        toggle={() => {}}
      />,
    )
    expect(container.querySelectorAll('ul li')).toHaveLength(2)
    expect(screen.queryByLabelText('Die 2: Shield')).toBeNull()
    expect(screen.queryByText(/are on Skills/)).toBeNull()
  })

  it('notes nothing for an empty tray, and puts the all-placed note in the muted or felt style', () => {
    const empty = render(
      <DiceTray
        state={trayState('assign', { dice: [] })}
        legal={[]}
        act={() => {}}
        selected={[]}
        toggle={() => {}}
      />,
    )
    expect(empty.container.querySelector('p')).toBeNull()
    empty.unmount()
    const on = { skill: 's', use: 0, slot: 0, asFace: 'Sword' as const }
    const assignments = [0, 1, 2].map((die) => ({ die, ...on }))
    const state = trayState('assign', { assignments })
    const panel = render(
      <DiceTray state={state} legal={[]} act={() => {}} selected={[]} toggle={() => {}} />,
    )
    expect(panel.getByText('All your dice are on Skills.').className).toBe(styles.muted)
    panel.unmount()
    const bare = render(
      <DiceTray state={state} legal={[]} act={() => {}} selected={[]} toggle={() => {}} bare />,
    )
    expect(bare.getByText('All your dice are on Skills.').className).toBe(styles.engageFeltNote)
    expect(bare.container.querySelector('section')).toBeNull()
    expect(bare.container.querySelector('ul')!.className).toBe(styles.engageDiceList)
  })
})

describe('the dice tray around an exchange', () => {
  it('draws nothing with no exchange', () => {
    const state = { ...engagedState(), exchange: null }
    const { container } = render(
      <DiceTray state={state} legal={[]} act={() => {}} selected={[]} toggle={() => {}} />,
    )
    expect(container.innerHTML).toBe('')
  })

  it('loads the 3D dice only when they are on and the dice have been rolled', () => {
    const tray = (state: GameState, dice3d: boolean) =>
      render(
        <DiceTray
          state={state}
          legal={[]}
          act={() => {}}
          selected={[]}
          toggle={() => {}}
          dice3d={dice3d}
        />,
      )
    const off = tray(trayState('roll'), false)
    expect(off.queryByText('Loading 3D dice…')).toBeNull()
    off.unmount()
    const unrolled = tray(trayState('roll', { rollsUsed: 0 }), true)
    expect(unrolled.queryByText('Loading 3D dice…')).toBeNull()
    unrolled.unmount()
    const on = tray(trayState('roll'), true)
    expect(on.getByText('Loading 3D dice…').className).toBe(styles.muted)
  })

  it('leaves the enemy dice and their own-dice heading out when the modal shows them', () => {
    const { container } = render(
      <DiceTray
        state={engagedState()}
        legal={[]}
        act={() => {}}
        selected={[]}
        toggle={() => {}}
        enemyDice={false}
      />,
    )
    expect(container.querySelector('[data-testid="enemy-dice"]')).toBeNull()
    expect(container.querySelector('h3')).toBeNull()
  })

  it('styles the own-dice heading under the enemy dice as a subtitle', () => {
    const { container } = render(
      <DiceTray state={engagedState()} legal={[]} act={() => {}} selected={[]} toggle={() => {}} />,
    )
    const own = [...container.querySelectorAll('h3')].find((h) => h.textContent === 'Your dice')
    expect(own!.className).toBe(styles.subTitle)
  })
})

describe('the enemy dice drawing', () => {
  it('on the tray: a plain list, each die with its face, kind, style and a hidden caption', () => {
    const { container } = render(<EnemyDice state={engagedState()} />)
    const group = container.querySelector('[data-testid="enemy-dice"]')!
    expect(group.getAttribute('class')).toBeNull()
    const list = group.querySelector('ul')!
    expect(list.className).toBe(styles.dice)
    expect(list.getAttribute('aria-label')).toBeNull()
    const dice = [...list.querySelectorAll('[data-face]')] as HTMLElement[]
    expect(dice.map((d) => d.dataset.face)).toEqual(['hit', 'miss', 'special'])
    for (const d of dice) expect(d.className.split(' ')).toContain(styles.enemyDie)
    expect(dice[0]!.className.split(' ')).not.toContain(styles.enemyElite)
    expect(dice[2]!.className.split(' ')).toContain(styles.enemyElite)
    const caption = list.querySelector(`.${styles.enemyDieLabel}`)!
    expect(caption.getAttribute('aria-hidden')).toBe('true')
    const { hitDamage } = engagedState().config.combat.engage
    expect(caption.querySelector('strong')!.textContent).toBe(`Hit ${hitDamage}`)
  })

  it('on the felt: a group and a list named Enemy dice', () => {
    const { container } = render(<EnemyDice state={engagedState()} bare />)
    const group = container.querySelector('[data-testid="enemy-dice"]')!
    expect(group.className).toBe(styles.engageDiceGroup)
    const list = group.querySelector('ul')!
    expect(list.className).toBe(styles.engageDiceList)
    expect(list.getAttribute('aria-label')).toBe('Enemy dice')
  })

  it('leaves the heading out on request', () => {
    const { container } = render(<EnemyDice state={engagedState()} heading={false} />)
    expect(container.querySelector('h3')).toBeNull()
  })

  it('marks no die cancelled when drawing the result rolls', () => {
    const state = engagedState()
    const cancelled = {
      ...state,
      config: {
        ...state.config,
        combat: {
          ...state.config.combat,
          engage: { ...state.config.combat.engage, defeatedDice: 'cancelled' as const },
        },
      },
      enemies: state.enemies.filter((e) => e.id !== 'g1'),
    }
    const rolls = state.exchange!.engage!.enemyDice
    const { container } = render(<EnemyDice state={cancelled} rolls={rolls} />)
    expect(container.querySelectorAll('[data-face]')).toHaveLength(3)
    expect(container.querySelectorAll('[data-cancelled]')).toHaveLength(0)
  })
})

describe('enemyKindOf', () => {
  const hex = { q: 0, r: 0 }
  const state = (): GameState => ({
    ...engagedState(),
    log: [
      {
        type: 'enemySpawned',
        rule: '9.1',
        enemy: 'gone-grunt',
        kind: 'grunt',
        hex,
        spilled: false,
      },
      { type: 'eliteReplaced', rule: '10.5', grunt: 'gone-grunt', elite: 'gone-elite', hex },
    ] as unknown as GameState['log'],
  })

  it('reads a live enemy from the map', () => {
    expect(enemyKindOf(state(), 'x1')).toBe('elite')
  })

  it('reads a defeated enemy from the event that put it on the map', () => {
    expect(enemyKindOf(state(), 'gone-grunt')).toBe('grunt')
    expect(enemyKindOf(state(), 'gone-elite')).toBe('elite')
    expect(enemyKindOf(state(), 'never')).toBeUndefined()
  })
})
