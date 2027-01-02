import { botChoice } from '@survival/bot'
import { defaultContent } from '@survival/content'
import { applyAction, createGame, legalActions, type GameState } from '@survival/engine'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { skillText } from './effectText.ts'
import styles from './Play.module.css'
import { SkillBoard } from './SkillBoard.tsx'
import { planPlacement } from './targets.ts'

const config = defaultContent.config

/** An engagement at its Use dice step with Sword, Wand, Sword; Strike already fired with die 1. */
function strikeFiredOnce(): GameState {
  const cfg = {
    ...config,
    player: { ...config.player, startingDice: 3, starterSkills: ['cleave', 'strike'] },
    combat: { ...config.combat, model: 'engage' as const },
  }
  let s = createGame(cfg, 4)
  for (let i = 0; i < 2000 && s.exchange?.step !== 'assign'; i++) {
    const engage = legalActions(s).find((a) => a.type === 'engage')
    const stop = legalActions(s).find((a) => a.type === 'stopRolling')
    s = applyAction(s, stop ?? engage ?? botChoice(s)!).state
  }
  const ex = s.exchange!
  const faces = ['Sword', 'Wand', 'Sword'] as const
  return {
    ...s,
    exchange: {
      ...ex,
      dice: ex.dice.map((d, i) => ({ ...d, face: faces[i] ?? d.face })),
      assignments: [{ die: 0, skill: 'strike', use: 0, slot: 0, asFace: 'Sword' }],
    },
  } as GameState
}

afterEach(cleanup)

const strikeTile = () => screen.getByText('Strike:').closest('li')!

describe('SkillBoard: a Skill that fires more than once', () => {
  it('unlimited: a fired Skill says so and offers its next use to a fitting die', () => {
    const state = strikeFiredOnce()
    render(
      <SkillBoard
        state={state}
        legal={legalActions(state)}
        act={() => {}}
        actAll={() => {}}
        selected={[2]}
      />,
    )
    expect(within(strikeTile()).getByText('fired')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Put die 3 on Strike' })).toBeTruthy()
  })

  it('unlimited, nothing chosen: a fired Skill that the free dice fill again can fire again', () => {
    const state = strikeFiredOnce()
    render(
      <SkillBoard
        state={state}
        legal={legalActions(state)}
        act={() => {}}
        actAll={() => {}}
        selected={[]}
      />,
    )
    expect(within(strikeTile()).getByText('can fire again')).toBeTruthy()
  })
})

describe('SkillBoard: a Skill with more slots than the player has dice', () => {
  function game(startingDice: number, players = 1): GameState {
    const s = createGame(
      {
        ...config,
        player: { ...config.player, startingDice, starterSkills: ['strike', 'spark-burst'] },
      },
      4,
      defaultContent,
      { players },
    )
    return players === 1 ? s : { ...s, current: 1 }
  }
  const renderBoard = (state: GameState) =>
    render(
      <SkillBoard
        state={state}
        legal={legalActions(state)}
        act={() => {}}
        actAll={() => {}}
        selected={[]}
      />,
    )

  it('at 1 die, a 2-slot Skill says it needs 2 dice and how to get more', () => {
    renderBoard(game(1))
    const spark = screen.getByText('Spark Burst:').closest('li')!
    expect(
      within(spark).getByText(
        'Needs 2 dice, you have 1. A level up or a card that adds a die gives you more.',
      ),
    ).toBeTruthy()
    expect(within(spark).getByText('needs 2 dice')).toBeTruthy()
    const strike = screen.getByText('Strike:').closest('li')!
    expect(within(strike).queryByText(/Needs \d dice/)).toBeNull()
  })

  it('in co-op, names the seat whose dice they are', () => {
    renderBoard(game(1, 2))
    const spark = screen.getByText('Spark Burst:').closest('li')!
    expect(
      within(spark).getByText(
        'Needs 2 dice, Player 2 has 1. A level up or a card that adds a die gives Player 2 more.',
      ),
    ).toBeTruthy()
  })

  it('at 2 dice, no Skill says it needs more', () => {
    renderBoard(game(2))
    expect(screen.queryByText(/Needs \d dice/)).toBeNull()
  })
})

describe('SkillBoard: enemies in range against the engaged ones', () => {
  /** Strike's engagement with 1 engaged enemy on the player's hex, plus `extra` that did not roll. */
  function engagedWith(extra: number): GameState {
    const s = strikeFiredOnce()
    const hex = s.players[s.current]!.hex
    const base = s.enemies[0]!
    const foes = ['foe', ...Array.from({ length: extra }, (_, i) => `bystander-${i}`)]
    return {
      ...s,
      enemies: foes.map((id) => ({ ...base, id, hex })),
      exchange: { ...s.exchange!, engage: { enemyDice: [{ enemy: 'foe', face: 'hit' }] } },
    } as GameState
  }
  const renderBoard = (state: GameState) =>
    render(
      <SkillBoard
        state={state}
        legal={legalActions(state)}
        act={() => {}}
        actAll={() => {}}
        selected={[]}
      />,
    )

  it('enemies in range that did not roll: the line says how many of them are engaged', () => {
    renderBoard(engagedWith(2))
    expect(strikeTile().textContent).toContain('3 enemies in range, 1 of them engaged')
    expect(strikeTile().textContent).toContain('3 in range, 1 engaged')
  })

  it('every enemy in range is engaged: the line gives the count alone', () => {
    renderBoard(engagedWith(0))
    expect(strikeTile().textContent).toContain('1 enemy in range')
    expect(strikeTile().textContent).not.toMatch(/engaged/)
  })
})

describe('the Skills heading names whose Skills they are (16.3)', () => {
  const heading = (state: GameState) => {
    render(<SkillBoard state={state} legal={[]} act={() => {}} actAll={() => {}} selected={[]} />)
    return screen.getByRole('heading', { level: 2 }).textContent
  }

  it('reads "Your Skills" solo', () => {
    expect(heading(createGame(config, 1))).toBe('Your Skills')
  })

  it('names the region by that heading, not a fixed "Skills"', () => {
    heading(createGame(config, 1))
    expect(screen.getByRole('region', { name: 'Your Skills' })).toBeTruthy()
    expect(screen.queryByRole('region', { name: 'Skills' })).toBeNull()
  })

  it('reads "Player 2\'s Skills" on the second player\'s turn in co-op', () => {
    const game = { ...createGame(config, 1, defaultContent, { players: 3 }), current: 1 }
    expect(heading(game)).toBe("Player 2's Skills")
  })
})

describe('SkillBoard: placing, taking back and confirming dice', () => {
  /** `strikeFiredOnce` with its assignments swapped for `assignments` (Sword, Wand, Sword). */
  const withAssignments = (assignments: NonNullable<GameState['exchange']>['assignments']) => {
    const s = strikeFiredOnce()
    return { ...s, exchange: { ...s.exchange!, assignments } } as GameState
  }
  const board = (
    state: GameState,
    selected: readonly number[],
    more: { legal?: readonly never[]; confirmButton?: boolean } = {},
  ) => {
    const act = vi.fn()
    const actAll = vi.fn()
    render(
      <SkillBoard
        state={state}
        legal={more.legal ?? legalActions(state)}
        act={act}
        actAll={actAll}
        selected={selected}
        {...(more.confirmButton === undefined ? {} : { confirmButton: more.confirmButton })}
      />,
    )
    return { act, actAll }
  }
  const tile = (name: string) => screen.getByText(`${name}:`).closest('li')!

  it('a button puts the chosen die on the Skill it fits, and its slot shows the fit', () => {
    const state = strikeFiredOnce()
    const { actAll } = board(state, [2])
    fireEvent.click(screen.getByRole('button', { name: 'Put die 3 on Strike' }))
    expect(actAll).toHaveBeenCalledWith(planPlacement(state, 'strike', [2]))
    expect(within(tile('Strike')).getByRole('img', { name: 'Sword' }).className).toBe(
      styles.slotFit,
    )
  })

  it('2 chosen dice read "dice 1, 3" on the Skill they fill together', () => {
    const state = withAssignments([])
    const { actAll } = board(state, [0, 2])
    fireEvent.click(screen.getByRole('button', { name: 'Put dice 1, 3 on Cleave' }))
    expect(actAll).toHaveBeenCalledWith(planPlacement(state, 'cleave', [0, 2]))
  })

  it('chosen dice that fit no Skill: a status line asks to unselect a die', () => {
    board(strikeFiredOnce(), [1])
    expect(screen.getByRole('status').textContent).toBe(
      'These dice fit no Skill together. Unselect a die.',
    )
    cleanup()
    board(strikeFiredOnce(), [2])
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('a filled slot takes its die back; the empty slot names its face', () => {
    const state = withAssignments([
      { die: 0, skill: 'strike', use: 0, slot: 0, asFace: 'Sword' },
      { die: 2, skill: 'cleave', use: 0, slot: 0, asFace: 'Sword' },
    ])
    const { act } = board(state, [])
    const back = within(tile('Cleave')).getByRole('button', { name: 'Die 3 (Sword) — take back' })
    expect(back.className).toBe(styles.slotFilled)
    fireEvent.click(back)
    expect(act).toHaveBeenCalledWith(
      legalActions(state).find((a) => a.type === 'unassignDie' && a.die === 2),
    )
    expect(within(tile('Cleave')).getByRole('img', { name: 'Sword' }).className).toBe(styles.slot)
  })

  it('a filled slot with no take-back names its die', () => {
    const state = withAssignments([
      { die: 0, skill: 'strike', use: 0, slot: 0, asFace: 'Sword' },
      { die: 2, skill: 'cleave', use: 0, slot: 0, asFace: 'Sword' },
    ])
    board(state, [], { legal: [] })
    const slot = within(tile('Cleave')).getByRole('img', { name: 'Die 3 (Sword)' })
    expect(slot.className).toBe(styles.slotFilled)
  })

  it('a Skill fired twice reads "fired ×2" and carries the fires class', () => {
    const state = withAssignments([
      { die: 0, skill: 'strike', use: 0, slot: 0, asFace: 'Sword' },
      { die: 2, skill: 'strike', use: 1, slot: 0, asFace: 'Sword' },
    ])
    board(state, [])
    expect(within(tile('Strike')).getByText('fired ×2')).toBeTruthy()
    expect(tile('Strike').classList.contains(styles.fires!)).toBe(true)
    expect(tile('Cleave').classList.contains(styles.fires!)).toBe(false)
  })

  it('a Skill the free dice can fill carries the could class only while no die is chosen', () => {
    board(strikeFiredOnce(), [])
    expect(tile('Strike').classList.contains(styles.could!)).toBe(true)
    cleanup()
    board(strikeFiredOnce(), [2])
    expect(tile('Strike').classList.contains(styles.could!)).toBe(false)
  })

  it('in an engagement the confirm button reads "End engagement: enemy dice hit" and confirms', () => {
    const state = strikeFiredOnce()
    const { act } = board(state, [])
    fireEvent.click(screen.getByRole('button', { name: 'End engagement: enemy dice hit' }))
    expect(act).toHaveBeenCalledWith(
      legalActions(state).find((a) => a.type === 'confirmAssignment'),
    )
  })

  it('outside an engagement the button reads "Confirm dice and fire Skills", and a full Skill "fires"', () => {
    const s = strikeFiredOnce()
    const exchange: { engage?: unknown } = { ...s.exchange! }
    delete exchange.engage
    const state = { ...s, exchange } as GameState
    board(state, [])
    expect(screen.getByRole('button', { name: 'Confirm dice and fire Skills' })).toBeTruthy()
    expect(within(tile('Strike')).getByText('fires')).toBeTruthy()
  })

  it('the engagement modal turns the confirm button off', () => {
    board(strikeFiredOnce(), [], { confirmButton: false })
    expect(screen.queryByRole('button', { name: /End engagement|Confirm dice/ })).toBeNull()
  })

  it('each Skill shows its effect text, and an attack with no enemy in range says it hits nothing', () => {
    const s = strikeFiredOnce()
    board({ ...s, enemies: [] } as GameState, [])
    const strike = s.content.skills.find((k) => k.id === 'strike')!
    const text = tile('Strike').textContent
    expect(text).toContain(skillText(strike.effect, s.config.combat.model))
    expect(text).toContain('No enemy in range: it would hit nothing')
    expect(text).toContain('none in range')
  })
})
