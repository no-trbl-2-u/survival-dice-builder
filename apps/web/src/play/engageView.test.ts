import { defaultContent, enemyHitText } from '@survival/content'
import type { Axial, GameEvent, GameState } from '@survival/engine'
import { describe, expect, it } from 'vitest'
import {
  asideNote,
  cancelledLine,
  engageFoes,
  engageHeadline,
  engageInstruction,
  engageInstructionShort,
  engageStage,
  enemyLabel,
  hitLine,
  hitsLine,
  lastEngagement,
  playerHex,
  resultLines,
  rollAgain,
} from './engageView.ts'
import { newRun } from './run.ts'

const r = 'Combat v3'

describe('engageView', () => {
  it('says at Roll when cards come and what a Star fits', () => {
    const rolling = (engage: object | undefined) =>
      ({ exchange: { step: 'roll', engage } }) as unknown as GameState
    expect(engageInstruction(rolling({ enemyDice: [] }))).toMatch(
      /After the last roll, you use them\. You can add cards from your hand when you use the dice\. A Star fits any Skill slot\.$/,
    )
    expect(engageInstruction(rolling(undefined))).toMatch(
      /Then you can add cards from your hand\. A Star fits any Skill slot\.$/,
    )
    expect(engageInstructionShort(rolling(undefined))).toBe('Keep or roll dice. Cards come after.')
  })

  it('says what comes next while the modal steps aside', () => {
    expect(asideNote(true)).toBe('Engagement over. The result comes next.')
    expect(asideNote(false)).toBe('Back to the engagement in a moment.')
  })

  it('turns Roll again off, and says why, when every die is kept', () => {
    expect(rollAgain([{ kept: true }, { kept: false }], 2)).toEqual({
      text: 'Roll again (2 left)',
      off: false,
    })
    expect(rollAgain([{ kept: true }], 2)).toEqual({
      text: 'Roll again: every die is kept',
      off: true,
    })
    expect(rollAgain([{ kept: true }, { kept: true }], 1).off).toBe(true)
    expect(rollAgain([], 2).off).toBe(false)
  })

  it('maps each exchange step to its stage', () => {
    expect(engageStage('roll')).toBe(0)
    expect(engageStage('cards')).toBe(1)
    expect(engageStage('reroll')).toBe(1)
    expect(engageStage('assign')).toBe(1)
    expect(engageStage('resolve')).toBe(2)
    expect(engageStage('targets')).toBe(2)
  })

  it('sums the latest engagement only, up to its end, and sees a knock-out', () => {
    const log: GameEvent[] = [
      { type: 'engaged', rule: r, player: 'p1', card: 'c1', enemyDice: [] },
      { type: 'enemyDamaged', rule: r, enemy: 'e1', amount: 9, health: 0 },
      { type: 'exchangeEnded', rule: r, player: 'p1' },
      {
        type: 'engaged',
        rule: r,
        player: 'p1',
        card: 'c2',
        enemyDice: [
          { enemy: 'e2', face: 'hit' },
          { enemy: 'e2', face: 'special' },
        ],
      },
      { type: 'skillFired', rule: r, player: 'p1', skill: 'strike' },
      { type: 'enemyDamaged', rule: r, enemy: 'e2', amount: 2, health: 1 },
      { type: 'enemyAttacked', rule: r, enemy: 'e2', player: 'p1', damage: 1 },
      { type: 'playerDamaged', rule: r, player: 'p1', toGuard: 1, toHealth: 0, health: 5 },
      { type: 'hitIgnored', rule: r, enemy: 'e2', player: 'p1' },
      { type: 'exchangeEnded', rule: r, player: 'p1' },
      { type: 'playerKnockedOut', rule: r, player: 'p1', materialsLost: 0, currencyLost: 0 },
      { type: 'enemyDamaged', rule: r, enemy: 'e3', amount: 5, health: 0 },
    ]
    const s = lastEngagement(log)
    expect(s).toMatchObject({
      dealt: 2,
      hitsTaken: 1,
      toGuard: 1,
      toHealth: 0,
      ignored: 1,
      fired: ['strike'],
      knockedOut: true,
    })
    expect(s?.enemyDice).toHaveLength(2)
    expect(engageHeadline(s!)).toBe('You were knocked out.')
    expect(engageHeadline({ ...s!, knockedOut: false, defeated: 1 })).toBe(
      'You defeated 1 enemy and your guard stopped 1 damage.',
    )
    expect(engageHeadline({ ...s!, knockedOut: false, defeated: 1, toGuard: 0 })).toBe(
      'You defeated 1 enemy and took no damage.',
    )
    expect(engageHeadline({ ...s!, knockedOut: false, toHealth: 2, toGuard: 1 })).toBe(
      'You dealt 2 damage and took 2 damage.',
    )
    // In co-op the verdict names the seat.
    expect(engageHeadline(s!, 'Player 2')).toBe('Player 2 was knocked out.')
    expect(engageHeadline({ ...s!, knockedOut: false, defeated: 1 }, 'Player 2')).toBe(
      'Player 2 defeated 1 enemy and their guard stopped 1 damage.',
    )
  })

  it('names the seat in co-op result lines and gives experience to all players (8.1, 8.2)', () => {
    const log: GameEvent[] = [
      { type: 'engaged', rule: r, player: 'p1', card: 'c1', enemyDice: [] },
      { type: 'exchangeEnded', rule: r, player: 'p1' },
    ]
    const base = lastEngagement(log)!
    const s = {
      ...base,
      dealt: 3,
      defeated: 1,
      healed: 2,
      experience: 2,
      currency: 3,
      hitsTaken: 1,
      toGuard: 1,
    }
    expect(resultLines(s)).toEqual({
      dealt: 'You dealt 3 damage and defeated 1 enemy.',
      healed: 'You healed 2 health.',
      gained: ['You gained 2 experience and 3 currency.'],
      hit: '1 enemy die hit you: 1 to guard, 0 to health.',
    })
    expect(resultLines(s, 'Player 2')).toEqual({
      dealt: 'Player 2 dealt 3 damage and defeated 1 enemy.',
      healed: 'Player 2 healed 2 health.',
      gained: ['All players gained 2 experience.', 'Player 2 gained 3 currency.'],
      hit: '1 enemy die hit Player 2: 1 to guard, 0 to health.',
    })
    expect(resultLines(base, 'Player 2')).toEqual({
      dealt: 'Player 2 dealt no damage.',
      healed: null,
      gained: [],
      hit: 'No enemy die hit Player 2.',
    })
  })

  it('counts cancelled enemy dice and names them only when there are some', () => {
    const log: GameEvent[] = [
      { type: 'engaged', rule: r, player: 'p1', card: 'c1', enemyDice: [] },
      { type: 'enemyDieCancelled', rule: r, enemy: 'e1', player: 'p1' },
      { type: 'enemyDieCancelled', rule: r, enemy: 'e1', player: 'p1' },
      { type: 'exchangeEnded', rule: r, player: 'p1' },
    ]
    const s = lastEngagement(log)!
    expect(s.cancelled).toBe(2)
    expect(cancelledLine(s)).toBe('2 dice of defeated enemies did not hit.')
    expect(cancelledLine({ ...s, cancelled: 1 })).toBe('1 die of defeated enemies did not hit.')
    expect(cancelledLine({ ...s, cancelled: 0 })).toBeNull()
  })

  it('names each damaged enemy with its health after, or that it was defeated', () => {
    const log: GameEvent[] = [
      { type: 'engaged', rule: r, player: 'p1', card: 'c1', enemyDice: [] },
      { type: 'enemyDamaged', rule: r, enemy: 'e1', amount: 2, health: 12 },
      { type: 'enemyDamaged', rule: r, enemy: 'e2', amount: 2, health: 0 },
      { type: 'enemyDefeated', rule: r, enemy: 'e2', kind: 'grunt', by: 'p1' },
      { type: 'enemyDamaged', rule: r, enemy: 'e1', amount: 1, health: 11 },
      { type: 'exchangeEnded', rule: r, player: 'p1' },
    ]
    const s = lastEngagement(log)!
    expect(s.hits).toEqual([
      { enemy: 'e1', amount: 3, health: 11, defeated: false },
      { enemy: 'e2', amount: 2, health: 0, defeated: true },
    ])
    const names: Record<string, string> = { e1: 'elite, 1 hex north', e2: 'grunt' }
    expect(hitsLine(s, (id) => names[id] ?? 'enemy')).toBe(
      'Elite, 1 hex north took 3 damage: 11 health left. Grunt took 2 damage and was defeated.',
    )
    expect(hitsLine({ ...s, hits: [] }, () => 'enemy')).toBeNull()
  })

  it('is null with no engagement', () => {
    expect(lastEngagement([])).toBeNull()
  })

  /** A 2-player state in an exchange at `step`; Player 2 (at 2,0) engages. */
  function inExchange(
    step: string,
    extra: Partial<GameState> = {},
    exchange: Record<string, unknown> = {},
  ): GameState {
    const s = newRun(defaultContent.config, 1, 2).state
    const p2: Axial = { q: 2, r: 0 }
    return {
      ...s,
      current: 1,
      players: s.players.map((p, i) => (i === 1 ? { ...p, hex: p2 } : p)),
      exchange: { step, queue: [{ skill: 'shot' }], engage: { enemyDice: [] }, ...exchange },
      ...extra,
    } as unknown as GameState
  }

  it('gives every step its own instruction, naming the Skill that picks a target', () => {
    expect(engageInstruction(inExchange('cards'))).toBe(
      'Add a card from your hand, or choose Done adding cards.',
    )
    expect(engageInstruction(inExchange('reroll'))).toBe(
      'Choose dice to reroll, or stop rerolling.',
    )
    expect(engageInstruction(inExchange('assign'))).toBe(
      `Select dice. Then choose a Skill they fit. A Star fits any slot. A full Skill fires at once. ${enemyHitText(defaultContent.config)}`,
    )
    expect(engageInstruction(inExchange('targets'))).toBe('Shot fires. Choose the enemy it hits.')
    expect(engageInstruction(inExchange('resolve'))).toBe('Shot fires. Choose the enemy it hits.')
    expect(engageInstruction(inExchange('targets', {}, { queue: [{ skill: 'gone' }] }))).toBe(
      'Your Skill fires. Choose the enemy it hits.',
    )
    expect(engageInstructionShort(inExchange('cards'))).toBe('Add a card, or Done.')
    expect(engageInstructionShort(inExchange('reroll'))).toBe('Pick dice to reroll, or stop.')
    expect(engageInstructionShort(inExchange('assign'))).toBe('Pick dice, then a Skill.')
    expect(engageInstructionShort(inExchange('resolve'))).toBe('Shot: pick its target.')
    const idle = { exchange: null } as unknown as GameState
    expect(engageInstruction(idle)).toBe('')
    expect(engageInstructionShort(idle)).toBe('')
  })

  it("sees from the current player's hex, or the origin with no player", () => {
    const s = inExchange('roll')
    expect(playerHex(s)).toEqual({ q: 2, r: 0 })
    expect(playerHex({ ...s, current: 0 })).toEqual(s.players[0]?.hex)
    expect(playerHex({ ...s, players: [] })).toEqual({ q: 0, r: 0 })
    const near = inExchange('roll', {
      enemies: [{ id: 'e1', kind: 'grunt', health: 2, hex: { q: 2, r: 0 } }],
    })
    expect(enemyLabel(near, 'e1', playerHex(near))).toBe('grunt, on your hex')
  })

  it('counts the foes by kind in content order, each enemy once, gone ones by their kind', () => {
    const at: Axial = { q: 3, r: 0 }
    const foes = (enemyDice: { enemy: string }[], extra: Partial<GameState> = {}) =>
      engageFoes(inExchange('roll', extra, { engage: { enemyDice } }))
    const enemies = [
      { id: 'e1', kind: 'elite', health: 12, hex: at },
      { id: 'e2', kind: 'grunt', health: 2, hex: at },
      { id: 'e3', kind: 'grunt', health: 2, hex: at },
    ]
    expect(foes([])).toBe('')
    expect(foes([{ enemy: 'e2' }, { enemy: 'e2' }], { enemies })).toBe('1 grunt')
    expect(foes([{ enemy: 'e1' }, { enemy: 'e2' }, { enemy: 'e3' }], { enemies })).toBe(
      '2 grunts and 1 elite',
    )
    const log: GameEvent[] = [
      { type: 'enemyDefeated', rule: r, enemy: 'e8', kind: 'grunt', by: 'p1' },
      { type: 'enemyDefeated', rule: r, enemy: 'e9', kind: 'elite', by: 'p1' },
    ]
    expect(foes([{ enemy: 'e9' }], { enemies, log })).toBe('1 elite')
    expect(foes([{ enemy: 'e7' }], { enemies, log })).toBe('1 enemy')
    expect(
      foes([{ enemy: 'e7' }, { enemy: 'e1' }, { enemy: 'e2' }], {
        enemies,
        log,
        content: {
          ...defaultContent,
          enemies: {
            ...defaultContent.enemies,
            enemies: [...defaultContent.enemies.enemies].reverse(),
          },
        },
      }),
    ).toBe('1 enemy, 1 elite and 1 grunt')
  })

  it('reads a target pick aloud: the hits, then the defeats, from the picker', () => {
    const before = inExchange('targets', {
      enemies: [
        { id: 'e1', kind: 'elite', health: 12, hex: { q: 2, r: 0 } },
        { id: 'e2', kind: 'grunt', health: 2, hex: { q: 2, r: 0 } },
      ],
    })
    const events: GameEvent[] = [
      { type: 'enemyDamaged', rule: r, enemy: 'e1', amount: 2, health: 10 },
      { type: 'enemyDamaged', rule: r, enemy: 'e2', amount: 2, health: 0 },
      { type: 'enemyDefeated', rule: r, enemy: 'e2', kind: 'grunt', by: 'p2' },
    ]
    expect(hitLine(before, events)).toBe(
      'Shot hit elite, on your hex: 2 damage, 10 health left. Shot defeated grunt, on your hex.',
    )
    expect(hitLine(before, [])).toBe('')
  })

  it('sums heals, gains, defeats and health damage, and an unfinished engagement to the end', () => {
    const log: GameEvent[] = [
      { type: 'engaged', rule: r, player: 'p1', card: 'c1', enemyDice: [] },
      { type: 'enemyDefeated', rule: r, enemy: 'e1', kind: 'grunt', by: 'p1' },
      { type: 'enemyDefeated', rule: r, enemy: 'e2', kind: 'grunt', by: 'p1' },
      { type: 'playerDamaged', rule: r, player: 'p1', toGuard: 0, toHealth: 3, health: 2 },
      { type: 'healed', rule: r, player: 'p1', amount: 2, health: 4 },
      { type: 'experienceGained', rule: r, amount: 4, experience: 4 },
      { type: 'currencyGained', rule: r, player: 'p1', amount: 5, currency: 5 },
      { type: 'healed', rule: r, player: 'p1', amount: 1, health: 5 },
    ]
    const s = lastEngagement(log)!
    expect(s).toMatchObject({
      defeated: 2,
      toHealth: 3,
      healed: 3,
      experience: 4,
      currency: 5,
      knockedOut: false,
    })
    expect(s.events).toHaveLength(8)
    // A knock-out counts only right after the engagement's end.
    const out: GameEvent = {
      type: 'playerKnockedOut',
      rule: r,
      player: 'p1',
      materialsLost: 0,
      currencyLost: 0,
    }
    expect(lastEngagement([out, log[0]!])?.knockedOut).toBe(false)
  })

  it('words plural defeats, hits and ignored hits, and gains of one kind', () => {
    const base = lastEngagement([
      { type: 'engaged', rule: r, player: 'p1', card: 'c1', enemyDice: [] },
    ])!
    const s = { ...base, dealt: 5, defeated: 2, hitsTaken: 2, toGuard: 1, toHealth: 1 }
    expect(engageHeadline(s)).toBe('You defeated 2 enemies and took 1 damage.')
    expect(engageHeadline(base)).toBe('You dealt no damage and took no damage.')
    expect(resultLines({ ...s, ignored: 1, experience: 2 })).toEqual({
      dealt: 'You dealt 5 damage and defeated 2 enemies.',
      healed: null,
      gained: ['You gained 2 experience.'],
      hit: '2 enemy dice hit you: 1 to guard, 1 to health (1 ignored).',
    })
    expect(resultLines({ ...base, ignored: 2, currency: 1 }).hit).toBe(
      'No enemy die hit you (2 ignored).',
    )
    expect(resultLines({ ...base, currency: 1 }).gained).toEqual(['You gained 1 currency.'])
  })
})
