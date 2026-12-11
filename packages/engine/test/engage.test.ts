import { defaultContent, type Face, type GameConfig, type SkillFace } from '@survival/content'
import { describe, expect, it } from 'vitest'
import {
  cancelledEnemyDice,
  ENGAGEMENT_END,
  finishEngagement,
  siege,
} from '../src/combat/engage.ts'
import { rerollUnkept, rollDie } from '../src/dice/dice.ts'
import {
  applyAction,
  createGame,
  enemiesInRange,
  legalActions,
  type Action,
  type Enemy,
  type EnemyDieRoll,
  type GameState,
} from '../src/index.ts'

const config: GameConfig = {
  ...defaultContent.config,
  combat: { ...defaultContent.config.combat, model: 'engage' },
}

const grunt = (id: string, q: number, r: number): Enemy => ({
  id,
  kind: 'grunt',
  health: 2,
  hex: { q, r },
})

/** Plays the first legal action until `stop`. */
function until(start: GameState, stop: (s: GameState) => boolean, max = 500): GameState {
  let s = start
  for (let i = 0; i < max && !stop(s) && s.phase !== 'ended'; i++) {
    s = applyAction(s, legalActions(s)[0]!).state
  }
  return s
}

/** A solo run at the start of Combat, figure on (3,0), with 2 grunts next to it. */
function inCombat(): GameState {
  const s = until(createGame(config, 4), (x) => x.phase === 'combat' && !x.exchange)
  return {
    ...s,
    players: [{ ...s.players[0]!, hex: { q: 3, r: 0 } }],
    enemies: [grunt('g1', 4, 0), grunt('g2', 3, 1)],
  }
}

describe('enemiesInRange (the targets a Skill can reach)', () => {
  // Figure on (3,0); enemies at distance 0, 1, 2 and 3, listed out of distance order.
  const field = (): GameState => ({
    ...inCombat(),
    enemies: [grunt('d2', 5, 0), grunt('d0', 3, 0), grunt('d3', 6, 0), grunt('d1', 3, 1)],
  })
  const ids = (s: GameState, range: number) => enemiesInRange(s, range).map((e) => e.id)

  it('counts an enemy at exactly the range as in range, and 1 hex further as out', () => {
    expect(ids(field(), 2)).toEqual(['d2', 'd0', 'd1'])
    expect(ids(field(), 1)).toEqual(['d0', 'd1'])
  })

  it('reaches only the figure hex at range 0, and nothing when no enemy is near', () => {
    expect(ids(field(), 0)).toEqual(['d0'])
    expect(ids({ ...field(), enemies: [] }, 3)).toEqual([])
  })

  it('keeps the state order of enemies, not distance order', () => {
    expect(ids(field(), 3)).toEqual(['d2', 'd0', 'd3', 'd1'])
  })

  it('measures from the current player, not the first seat', () => {
    const s = field()
    const two: GameState = {
      ...s,
      players: [s.players[0]!, { ...s.players[0]!, id: 'p2', hex: { q: 6, r: 0 } }],
      current: 1,
    }
    expect(ids(two, 1)).toEqual(['d2', 'd3'])
    expect(ids({ ...two, current: 0 }, 1)).toEqual(['d0', 'd1'])
  })

  it('does not change the state it reads', () => {
    const s = field()
    const before = JSON.stringify(s)
    enemiesInRange(s, 3)
    expect(JSON.stringify(s)).toBe(before)
  })
})

describe('Combat v3 engagements', () => {
  const engage = (s: GameState): Action => legalActions(s).find((a) => a.type === 'engage')!

  /** An engagement in the assign step with the given dice and enemy dice. */
  const withDice = (s: GameState, faces: Face[], enemyDice: EnemyDieRoll[]): GameState => ({
    ...s,
    exchange: {
      ...s.exchange!,
      step: 'assign',
      dice: faces.map((face) => ({ face, kept: false })),
      engage: { enemyDice },
    },
  })

  it('Engage can be played anywhere, even with no enemy near; a reroll only inside one', () => {
    const s = { ...inCombat(), enemies: [] }
    const legal = legalActions(s)
    expect(legal.some((a) => a.type === 'engage')).toBe(true)
    const rerolls = legal.filter((a) => {
      if (a.type !== 'playOption') return false
      const card = s.players[0]!.hand.find((c) => c.id === a.card)!
      const def = s.content.cards.find((d) => d.id === card.def)!
      return def.combat?.[a.option]?.kind === 'reroll'
    })
    expect(rerolls).toEqual([])
  })

  it('between engagements each card offers Move, Heal, Repair or Engage, and a discard; inside one, its heal and reroll', () => {
    const base = inCombat()
    const hand = [
      { id: 's1', def: 'sprint' },
      { id: 'b1', def: 'bandage' },
      { id: 'f1', def: 'forage' },
      { id: 'm1', def: 'mason' },
    ]
    const s: GameState = { ...base, players: [{ ...base.players[0]!, hand }] }
    const between = legalActions(s).filter((a) => a.type !== 'buyCard')
    expect(between).toEqual([
      { type: 'playOption', card: 's1', option: 0 },
      { type: 'engage', card: 's1', option: 1 },
      { type: 'playOption', card: 'b1', option: 0 },
      { type: 'engage', card: 'f1', option: 0 },
      { type: 'playOption', card: 'f1', option: 1 },
      { type: 'playOption', card: 'm1', option: 0 },
      { type: 'discardCard', card: 's1' },
      { type: 'discardCard', card: 'b1' },
      { type: 'discardCard', card: 'f1' },
      { type: 'discardCard', card: 'm1' },
    ])
    // Engaged with the Sprint: the cards left add their heal and reroll options, never a Repair.
    const engaged = withDice(applyAction(s, engage(s)).state, ['Blank'], [])
    expect(legalActions(engaged).filter((a) => a.type === 'playOption')).toEqual([
      { type: 'playOption', card: 'b1', option: 0 },
      { type: 'playOption', card: 'b1', option: 1 },
      { type: 'playOption', card: 'f1', option: 1 },
    ])
  })

  it('a card with no Combat list of its own offers Engage and a discard, and engages with it', () => {
    const base = inCombat()
    const bare = { ...base.content.cards.find((c) => c.id === 'sprint')! }
    delete bare.combat
    const content = {
      ...base.content,
      cards: base.content.cards.map((c) => (c.id === 'sprint' ? bare : c)),
    }
    const s: GameState = {
      ...base,
      content,
      players: [{ ...base.players[0]!, hand: [{ id: 's1', def: 'sprint' }] }],
    }
    expect(legalActions(s).filter((a) => a.type !== 'buyCard')).toEqual([
      { type: 'engage', card: 's1', option: 0 },
      { type: 'discardCard', card: 's1' },
    ])
    const engaged = applyAction(s, { type: 'engage', card: 's1', option: 0 }).state
    expect(engaged.exchange?.engage).toBeDefined()
    expect(engaged.players[0]!.hand).toEqual([])
  })

  it('only enemies next to the player roll enemy dice; they never reroll', () => {
    const s = { ...inCombat(), enemies: [grunt('g1', 4, 0), grunt('f1', 5, 0)] }
    const engaged = applyAction(s, engage(s)).state
    const dice = engaged.exchange?.engage?.enemyDice ?? []
    expect(dice.map((d) => d.enemy)).toEqual(['g1'])
    expect(engaged.players[0]!.hand).toHaveLength(s.players[0]!.hand.length - 1)
    const rolled = applyAction(engaged, { type: 'roll' }).state
    expect(rolled.exchange?.engage?.enemyDice).toEqual(dice)
  })

  it('the enemies next to the player roll their enemy dice oldest first, not in state order', () => {
    const elite: Enemy = { id: 'e12', kind: 'elite', health: 5, hex: { q: 4, r: 0 } }
    const s = { ...inCombat(), enemies: [elite, grunt('e3', 3, 1), grunt('e2', 2, 1)] }
    const engaged = applyAction(s, engage(s)).state
    const dice = engaged.exchange?.engage?.enemyDice ?? []
    // e12 is newer than e3 (by number, not by text), and an elite rolls 2 dice.
    expect(dice.map((d) => d.enemy)).toEqual(['e2', 'e3', 'e12', 'e12'])
    // The same roll whatever order the state lists them in.
    const reordered = { ...s, enemies: [...s.enemies].reverse() }
    expect(applyAction(reordered, engage(reordered)).state.exchange?.engage?.enemyDice).toEqual(
      dice,
    )
  })

  it('a gamble from afar: no enemy next to the player, so no enemy die rolls', () => {
    const s = { ...inCombat(), enemies: [grunt('f1', 5, 0)] }
    const engaged = applyAction(s, engage(s)).state
    expect(engaged.exchange?.engage?.enemyDice).toEqual([])
  })

  /** Puts 1 die on a Skill's first slot (a full Skill fires at once). */
  const put = (s: GameState, die: number, skill: string, asFace: SkillFace) =>
    applyAction(s, { type: 'assignDie', die, skill, use: 0, slot: 0, asFace })

  it('stop rolling goes straight to using the dice', () => {
    let s: GameState = { ...inCombat(), enemies: [grunt('g1', 4, 0)] }
    s = applyAction(s, engage(s)).state
    s = applyAction(s, { type: 'stopRolling' }).state
    expect(s.exchange?.step).toBe('assign')
  })

  it('die by die: Bow first on the far grunt, then Sword on the adjacent one', () => {
    let s: GameState = { ...inCombat(), enemies: [grunt('g1', 4, 0), grunt('f1', 5, 0)] }
    s = withDice(applyAction(s, engage(s)).state, ['Sword', 'Bow'], [])
    // The Bow fills Shot: it fires and waits for its target (either grunt is in range 2).
    s = put(s, 1, 'shot', 'Bow').state
    expect(s.exchange?.step).toBe('resolve')
    expect(legalActions(s)).toEqual([
      { type: 'resolveSkill', skill: 'shot', use: 0, enemy: 'g1' },
      { type: 'resolveSkill', skill: 'shot', use: 0, enemy: 'f1' },
    ])
    s = applyAction(s, { type: 'resolveSkill', skill: 'shot', use: 0, enemy: 'f1' }).state
    expect(s.exchange?.step).toBe('assign')
    // Then the Sword: Strike reaches only g1.
    s = put(s, 0, 'strike', 'Sword').state
    expect(legalActions(s)).toEqual([
      { type: 'resolveSkill', skill: 'strike', use: 0, enemy: 'g1' },
    ])
    s = applyAction(s, legalActions(s)[0]!).state
    expect(s.enemies).toEqual([{ ...grunt('f1', 5, 0), health: 1 }])
  })

  it('an attack on each enemy resolves at once and skips an enemy past its range', () => {
    // Spark Burst: 1 damage to each enemy within 2 hexes. Grunts 1, 2 and 3 hexes away.
    let s: GameState = {
      ...inCombat(),
      enemies: [grunt('d1', 4, 0), grunt('d2', 5, 0), grunt('d3', 6, 0)],
    }
    s = { ...s, players: [{ ...s.players[0]!, skills: [...s.players[0]!.skills, 'spark-burst'] }] }
    s = withDice(applyAction(s, engage(s)).state, ['Wand', 'Bow', 'Shield'], [])
    s = put(s, 0, 'spark-burst', 'Wand').state
    s = applyAction(s, {
      type: 'assignDie',
      die: 1,
      skill: 'spark-burst',
      use: 0,
      slot: 1,
      asFace: 'Bow',
    }).state
    // No target to pick: it hit every enemy in range the moment its last die went on.
    expect(s.exchange?.step).toBe('assign')
    expect(legalActions(s).some((a) => a.type === 'resolveSkill')).toBe(false)
    expect(s.enemies).toEqual([
      { ...grunt('d1', 4, 0), health: 1 },
      { ...grunt('d2', 5, 0), health: 1 },
      grunt('d3', 6, 0),
    ])
  })

  it('Wand before Sword is allowed: the heal resolves the moment its die is placed', () => {
    let s: GameState = { ...inCombat(), enemies: [grunt('g1', 4, 0)] }
    s = withDice(applyAction(s, engage(s)).state, ['Sword', 'Wand'], [])
    s = { ...s, players: [{ ...s.players[0]!, health: 10 }] }
    const { state, events } = put(s, 1, 'mend', 'Wand')
    expect(events.map((e) => e.type)).toEqual(['dieAssigned', 'skillFired', 'healed'])
    expect(state.exchange?.step).toBe('assign')
  })

  it('the enemy dice resolve last, after the dice are used: guard from Guard soaks them', () => {
    let s: GameState = { ...inCombat(), enemies: [grunt('g1', 4, 0)] }
    s = withDice(applyAction(s, engage(s)).state, ['Shield'], [{ enemy: 'g1', face: 'hit' }])
    const health = s.players[0]!.health
    const { state, events } = put(s, 0, 'guard', 'Shield')
    const done = state.exchange
      ? applyAction(state, { type: 'confirmAssignment' })
      : { state, events: [] }
    const types = [...events, ...done.events].map((e) => e.type)
    expect(types.indexOf('guardGained')).toBeLessThan(types.indexOf('enemyAttacked'))
    expect(done.state.players[0]!.health).toBe(health)
    expect(done.state.exchange).toBeNull()
  })

  it('an attack with no enemy in range fires with no effect and asks for no target', () => {
    let s: GameState = { ...inCombat(), enemies: [grunt('f1', 6, 0)] }
    s = withDice(applyAction(s, engage(s)).state, ['Sword'], [])
    s = put(s, 0, 'strike', 'Sword').state
    expect(s.exchange?.step).not.toBe('resolve')
    expect(s.enemies).toEqual([grunt('f1', 6, 0)])
  })

  it('with nothing left to place and no reroll card, the engagement ends by itself', () => {
    let s: GameState = { ...inCombat(), enemies: [grunt('g1', 4, 0)] }
    s = applyAction(s, engage(s)).state
    s = { ...s, players: [{ ...s.players[0]!, hand: [] }] }
    s = withDice(s, ['Sword'], [])
    s = put(s, 0, 'strike', 'Sword').state
    s = applyAction(s, legalActions(s)[0]!).state
    expect(s.exchange).toBeNull()
  })

  it('"reroll 2" with 1 die rerolls that die only, then the engagement goes on by itself', () => {
    let s: GameState = { ...inCombat(), enemies: [grunt('g1', 4, 0)] }
    s = applyAction(s, engage(s)).state
    s = { ...s, players: [{ ...s.players[0]!, hand: [{ id: 'h1', def: 'haul' }] }] }
    s = withDice(s, ['Blank'], [])
    // Haul's second combat option rerolls 2 dice; there is only 1 to reroll.
    s = applyAction(s, { type: 'playOption', card: 'h1', option: 1 }).state
    expect(s.exchange?.step).toBe('reroll')
    expect(s.exchange?.rerollsLeft).toBe(1)
    s = applyAction(s, { type: 'rerollDie', die: 0 }).state
    expect(s.exchange?.step).toBe('assign')
    expect(s.exchange?.rerollsLeft).toBe(0)
  })

  it('a single reroll reports the face the die now shows, not the face it had', () => {
    let s: GameState = { ...inCombat(), enemies: [grunt('g1', 4, 0)] }
    s = applyAction(s, engage(s)).state
    s = { ...s, players: [{ ...s.players[0]!, hand: [{ id: 'h1', def: 'haul' }] }] }
    s = withDice(s, ['Blank'], [])
    s = applyAction(s, { type: 'playOption', card: 'h1', option: 1 }).state
    const [face, rng] = rollDie(s.rng)
    // The die starts on a face other than the one the reroll will roll, so the two differ.
    const old: Face = face === 'Sword' ? 'Shield' : 'Sword'
    s = { ...s, exchange: { ...s.exchange!, dice: [{ face: old, kept: false }] } }
    const { state, events } = applyAction(s, { type: 'rerollDie', die: 0 })
    expect(state.exchange?.dice[0]?.face).toBe(face)
    expect(state.rng).toBe(rng)
    expect(events).toEqual([
      { type: 'dieRerolled', rule: '7.8', player: s.players[0]!.id, die: 0, face },
    ])
  })

  it('a second reroll card in one engagement may reroll a die the first one rerolled', () => {
    let s: GameState = { ...inCombat(), enemies: [grunt('g1', 4, 0)] }
    s = applyAction(s, engage(s)).state
    const hand = [
      { id: 'h1', def: 'haul' },
      { id: 'h2', def: 'haul' },
    ]
    s = { ...s, players: [{ ...s.players[0]!, hand }] }
    s = withDice(s, ['Blank'], [])
    // Each numbered reroll picks its own different dice (OPEN-QUESTIONS row 23).
    s = applyAction(s, { type: 'playOption', card: 'h1', option: 1 }).state
    s = applyAction(s, { type: 'rerollDie', die: 0 }).state
    expect(s.exchange?.step).toBe('assign')
    s = applyAction(s, { type: 'playOption', card: 'h2', option: 1 }).state
    expect(s.exchange?.step).toBe('reroll')
    expect(s.exchange?.rerolled).toEqual([])
    expect(legalActions(s)).toContainEqual({ type: 'rerollDie', die: 0 })
  })

  it('"reroll all" leaves a die already on a Skill as it is and rerolls only the others', () => {
    let s: GameState = { ...inCombat(), enemies: [grunt('g1', 4, 0)] }
    s = applyAction(s, engage(s)).state
    s = { ...s, players: [{ ...s.players[0]!, hand: [{ id: 'r1', def: 'starter-rest' }] }] }
    s = withDice(s, ['Shield', 'Blank', 'Blank'], [])
    s = put(s, 0, 'guard', 'Shield').state
    expect(s.exchange?.step).toBe('assign')
    const placed = s.exchange!.dice[0]
    // Rest's second combat option rerolls every die not yet used on a Skill (7.8).
    const { state, events } = applyAction(s, { type: 'playOption', card: 'r1', option: 1 })
    expect(state.exchange?.dice[0]).toEqual(placed)
    const rerolled = events.flatMap((e) => (e.type === 'dieRerolled' ? [e.die] : []))
    expect(rerolled).toEqual([1, 2])
  })

  it('"reroll all" moves the run rng on by one roll per rerolled die and keeps each kept flag', () => {
    let s: GameState = { ...inCombat(), enemies: [grunt('g1', 4, 0)] }
    s = applyAction(s, engage(s)).state
    s = { ...s, players: [{ ...s.players[0]!, hand: [{ id: 'r1', def: 'starter-rest' }] }] }
    s = withDice(s, ['Shield', 'Blank', 'Blank'], [])
    // Die 1 was kept in the keep step; die 2 was not. Neither is on a Skill yet.
    const dice = s.exchange!.dice.map((d, i) => ({ ...d, kept: i === 1 }))
    s = { ...s, exchange: { ...s.exchange!, dice } }
    s = put(s, 0, 'guard', 'Shield').state
    const before = s.exchange!.dice
    const { state } = applyAction(s, { type: 'playOption', card: 'r1', option: 1 })
    // The 2 dice not on a Skill roll from the run rng, in order; the rng moves on past them.
    const [rolled, rng] = rerollUnkept(s.rng, [
      { face: 'Blank', kept: false },
      { face: 'Blank', kept: false },
    ])
    expect(state.rng).toBe(rng)
    expect(state.rng).not.toBe(s.rng)
    expect(state.exchange?.dice).toEqual([
      before[0],
      { face: rolled[0]!.face, kept: true },
      { face: rolled[1]!.face, kept: false },
    ])
  })

  it('a heal card added inside an engagement goes on the table and heals at once, tagged 7.8', () => {
    let s: GameState = { ...inCombat(), enemies: [grunt('g1', 4, 0)] }
    s = applyAction(s, engage(s)).state
    const hand = [
      { id: 'b1', def: 'bandage' },
      { id: 'h1', def: 'haul' },
    ]
    s = { ...s, players: [{ ...s.players[0]!, hand, health: 10 }] }
    s = withDice(s, ['Blank'], [])
    // Bandage's first combat option heals 2, inside the engagement as well as between them.
    const { state, events } = applyAction(s, { type: 'playOption', card: 'b1', option: 0 })
    expect(events.slice(0, 2)).toEqual([
      { type: 'cardPlayed', rule: '7.8', player: 'p1', card: 'b1', half: 'bottom' },
      { type: 'healed', rule: '7.8', player: 'p1', amount: 2, health: 12 },
    ])
    expect(state.players[0]).toMatchObject({
      health: 12,
      hand: [{ id: 'h1', def: 'haul' }],
      inPlay: [...s.players[0]!.inPlay, { id: 'b1', def: 'bandage' }],
      discard: s.players[0]!.discard,
    })
    expect(state.exchange).not.toBeNull()
  })

  it('there is no enemy attack phase: discarding a hand next to enemies costs no health', () => {
    let s = inCombat()
    const health = s.players[0]!.health
    for (let i = 0; i < 5; i++) {
      const discard = legalActions(s).find((a) => a.type === 'discardCard')
      if (!discard) break
      s = applyAction(s, discard).state
    }
    expect(s.players[0]!.health).toBe(health)
  })

  it('siege: each enemy next to a structure deals siege damage to it', () => {
    const s = inCombat()
    const sieged = siege({ ...s, enemies: [grunt('g1', 2, 0)] })[0]
    expect(sieged.base.health).toBe(s.base.health - defaultContent.enemies.enemies[0]!.siege)
  })

  it('a full run in engage mode plays to an end with no errors', () => {
    let s = createGame(config, 11)
    let pick = 7
    for (let i = 0; i < 20_000 && s.phase !== 'ended'; i++) {
      const legal = legalActions(s)
      pick = (pick * 1103515245 + 12345) % 2147483648
      s = applyAction(s, legal[pick % legal.length]!).state
    }
    expect(s.round).toBeGreaterThan(1)
  })
})

describe("Combat v3 defeated enemies' dice (designer 2026-10-09)", () => {
  /**
   * An engagement about to end: g1 was defeated during it (no longer on the map), g2 is still
   * there. g1 rolled 2 Hits and a Miss, g2 rolled a Hit.
   */
  function ending(defeatedDice: 'hit' | 'cancelled', ignoreHits = 0): GameState {
    const s = inCombat()
    const engage = legalActions(s).find((a) => a.type === 'engage')!
    const opened = applyAction(s, engage).state
    return {
      ...opened,
      config: {
        ...opened.config,
        combat: {
          ...opened.config.combat,
          engage: { ...opened.config.combat.engage, defeatedDice },
        },
      },
      enemies: opened.enemies.filter((e) => e.id !== 'g1'),
      exchange: {
        ...opened.exchange!,
        ignoreHits,
        engage: {
          enemyDice: [
            { enemy: 'g1', face: 'hit' },
            { enemy: 'g1', face: 'miss' },
            { enemy: 'g2', face: 'hit' },
            { enemy: 'g1', face: 'hit' },
          ],
        },
      },
    }
  }
  const health = (s: GameState) => s.players[0]!.health
  const hitDamage = config.combat.engage.hitDamage

  it('the default rules tag each event of the engagement end with a section of rule 7.8', () => {
    const [, events] = finishEngagement(ending('hit', 1))
    expect(events.map((e) => [e.type, e.rule])).toEqual([
      ['hitIgnored', '7.8'],
      ['enemyAttacked', '7.8, Table 4'],
      ['playerDamaged', '7.8'],
      ['enemyAttacked', '7.8, Table 4'],
      ['playerDamaged', '7.8'],
      ['exchangeEnded', ENGAGEMENT_END],
    ])
    expect(ENGAGEMENT_END).toBe('7.8 step 9')
  })

  it('Combat v3 "hit" (default): every die rolled hits, even a defeated enemy\'s', () => {
    expect(defaultContent.config.combat.engage.defeatedDice).toBe('hit')
    const s = ending('hit')
    const [after, events] = finishEngagement(s)
    expect(events.filter((e) => e.type === 'enemyAttacked').map((e) => e.enemy)).toEqual([
      'g1',
      'g2',
      'g1',
    ])
    expect(events.some((e) => e.type === 'enemyDieCancelled')).toBe(false)
    expect(health(after)).toBe(health(s) - 3 * hitDamage)
    expect(cancelledEnemyDice(s)).toEqual([])
  })

  it('Combat v3 "cancelled": a defeated enemy\'s dice do not hit; the others still do', () => {
    const s = ending('cancelled')
    const [after, events] = finishEngagement(s)
    expect(events.filter((e) => e.type === 'enemyDieCancelled').map((e) => e.enemy)).toEqual([
      'g1',
      'g1',
    ])
    expect(events.filter((e) => e.type === 'enemyAttacked').map((e) => e.enemy)).toEqual(['g2'])
    expect(health(after)).toBe(health(s) - hitDamage)
    expect(cancelledEnemyDice(s)).toEqual([0, 1, 3])
  })

  it('Combat v3 "cancelled": a cancelled die does not use up an "ignore 1 hit"', () => {
    const s = ending('cancelled', 1)
    const [after, events] = finishEngagement(s)
    expect(events.filter((e) => e.type === 'hitIgnored').map((e) => e.enemy)).toEqual(['g2'])
    expect(events.some((e) => e.type === 'enemyAttacked')).toBe(false)
    expect(health(after)).toBe(health(s))
  })

  it('14.2 enemy dice that take the player to exactly 0 health knock them out at the engagement end', () => {
    const s = ending('hit')
    const exact = { ...s, players: [{ ...s.players[0]!, health: 3 * hitDamage, guard: 0 }] }
    const [after, events] = finishEngagement(exact)
    expect(after.players[0]).toMatchObject({ health: 0, knockedOut: true })
    expect(events.at(-1)).toMatchObject({ type: 'playerKnockedOut', rule: '14.2', player: 'p1' })
  })

  it('14.2 enemy dice that deal more than the health left stop the health at 0, not below', () => {
    const s = ending('hit')
    const low = { ...s, players: [{ ...s.players[0]!, health: 1, guard: 0 }] }
    const [after, events] = finishEngagement(low)
    const damaged = events.filter((e) => e.type === 'playerDamaged').map((e) => e.health)
    expect(damaged).toEqual([0, 0, 0])
    expect(after.players[0]).toMatchObject({ health: 0, knockedOut: true })
  })

  it('Combat v3 cancelledEnemyDice is empty outside an engagement', () => {
    expect(cancelledEnemyDice(inCombat())).toEqual([])
  })
})

describe('Combat v3: the hand across engagements (designer 2026-10-09)', () => {
  it('Combat v3 the cards left in hand stay after an engagement; only played cards are discarded', () => {
    const s = inCombat()
    const engage = legalActions(s).find((a) => a.type === 'engage')!
    const opened = applyAction(s, engage).state
    const hand = opened.players[0]!.hand.map((c) => c.id)
    expect(hand.length).toBeGreaterThan(0)
    const [after] = finishEngagement(opened)
    const player = after.players[0]!
    expect(player.hand.map((c) => c.id)).toEqual(hand)
    expect(player.inPlay).toEqual([])
    expect(player.discard.map((c) => c.id)).toContain(engage.type === 'engage' ? engage.card : '')
  })
})
