import { defaultContent } from '@survival/content'
import {
  applyAction,
  createGame,
  hexDistance,
  legalActions,
  sameAction,
  type Enemy,
  type GameState,
} from '@survival/engine'
import { describe, expect, it } from 'vitest'
import { bestTarget, defenderChoice } from './defender.ts'
import { goal, guardPost, POST_RANGE, threat } from './goals.ts'
import { botChoice } from './policy.ts'

const config = defaultContent.config
const defender = { policy: 'defender' } as const

/** A round 1 Prepare state with the figure on the base centre, with `patch` on top. */
function started(patch: Partial<GameState> = {}): GameState {
  const s = createGame(config, 1)
  return { ...applyAction(s, legalActions(s)[0]!).state, ...patch }
}

const withPlayer = (s: GameState, patch: Partial<GameState['players'][number]>): GameState => ({
  ...s,
  players: [{ ...s.players[0]!, ...patch }],
})

const enemy = (id: string, kind: string, health: number, q: number, r: number): Enemy => ({
  id,
  kind,
  health,
  hex: { q, r },
})

/** A Combat state between engagements, with this hand. */
function combat(hand: readonly string[], patch: Partial<GameState> = {}): GameState {
  return withPlayer(started({ phase: 'combat', ...patch }), {
    hand: hand.map((def, i) => ({ id: `c${i}`, def })),
  })
}

describe('the defender bot (phase 36)', () => {
  it('only ever chooses legal actions over 20 seeds', () => {
    for (let seed = 1; seed <= 20; seed++) {
      let s = createGame(config, seed)
      for (let steps = 0; s.phase !== 'ended' && steps < 1500; steps++) {
        const action = botChoice(s, defender)!
        expect(legalActions(s).some((a) => sameAction(a, action))).toBe(true)
        s = applyAction(s, action).state
      }
    }
  })

  it('targets an enemy the hit defeats, then the one nearest the base', () => {
    const s = started({
      enemies: [
        enemy('e1', 'elite', 14, 1, 0),
        enemy('e2', 'grunt', 1, 3, 0),
        enemy('e3', 'grunt', 2, 2, 0),
      ],
    })
    // 2 damage defeats both grunts: the nearer one wins over the weaker one.
    expect(bestTarget(s, ['e1', 'e2', 'e3'], 2)).toBe('e3')
    // 1 damage defeats only e2.
    expect(bestTarget(s, ['e1', 'e2', 'e3'], 1)).toBe('e2')
    // Nothing falls: the enemy nearest the base.
    expect(bestTarget(s, ['e1', 'e3'], 1)).toBe('e1')
  })

  it('prefers the defeat that cancels the most enemy dice in the engagement', () => {
    const s = started({ enemies: [enemy('e1', 'grunt', 2, 2, 0), enemy('e2', 'grunt', 2, 3, 0)] })
    const exchange = {
      step: 'targets' as const,
      dice: [],
      rollsUsed: 1,
      rerollsLeft: 0,
      rerolled: [],
      bonusDamage: 0,
      ignoreHits: 0,
      assignments: [],
      queue: [],
      engage: {
        enemyDice: [
          { enemy: 'e2', face: 'hit' as const },
          { enemy: 'e2', face: 'miss' as const },
        ],
      },
    }
    expect(bestTarget({ ...s, exchange }, ['e1', 'e2'], 2)).toBe('e2')
  })

  it('on a Tower tie it shoots the enemy nearest the base when both fall', () => {
    const tie = started({
      phase: 'combat',
      defenses: [{ id: 'd1', kind: 'tower', hex: { q: 3, r: 0 }, health: 3, builder: 'p1' }],
      towerQueue: ['d1'],
      enemies: [enemy('e1', 'grunt', 2, 2, 0), enemy('e2', 'grunt', 1, 4, 0)],
    })
    // The default bot shoots the weakest (e2); the defender the one nearer the base.
    expect(botChoice(tie)).toEqual({ type: 'chooseTowerTarget', tower: 'd1', enemy: 'e2' })
    expect(botChoice(tie, defender)).toEqual({
      type: 'chooseTowerTarget',
      tower: 'd1',
      enemy: 'e1',
    })
  })

  it('buys Training before a cheaper Shop tier (a Build II card)', () => {
    const s = withPlayer(
      started({
        upgrades: ['training-1'],
        active: { kind: 'build', buildsLeft: 1, costReduction: 0, level: 2 },
      }),
      { materials: 6 },
    )
    expect(botChoice(s)).toEqual({ type: 'buyUpgrade', upgrade: 'shop-1' })
    expect(botChoice(s, defender)).toEqual({ type: 'buyUpgrade', upgrade: 'training-2' })
  })

  it('off the base, builds a Tower near the base toward the threat', () => {
    const s = withPlayer(
      started({
        enemies: [enemy('e1', 'grunt', 2, 4, 0)],
        active: { kind: 'build', buildsLeft: 1, costReduction: 0, level: 1 },
      }),
      { materials: 4, hex: { q: 2, r: 0 } },
    )
    const choice = botChoice(s, defender) as { type: string; defense: string; q: number; r: number }
    expect(choice.type).toBe('build')
    expect(choice.defense).toBe('tower')
    expect(hexDistance(choice, { q: 0, r: 0 })).toBeLessThanOrEqual(POST_RANGE)
  })

  it('heads for a guard post with materials for a defense, and the threat in Combat', () => {
    const near = enemy('e1', 'grunt', 2, 3, 0)
    const s0 = started({ enemies: [near] })
    // Round 1 shows only the Base tile: no post yet. A revealed hex 2 from the base is one.
    expect(guardPost(s0, near.hex)).toBeNull()
    const ring = { ...s0.map.hexes['1,0']!, site: null }
    const map = { ...s0.map, hexes: { ...s0.map.hexes, '2,0': ring, '2,-1': ring } }
    const s = withPlayer({ ...s0, map }, { materials: 2 })
    expect(threat(s)?.id).toBe('e1')
    const post = goal(s, 'defender')
    expect(post).toEqual({ q: 2, r: 0 })
    expect(goal({ ...s, phase: 'combat' }, 'defender')).toEqual(near.hex)
    // An enemy far from the base is no threat.
    expect(threat(started({ enemies: [enemy('e1', 'grunt', 2, 6, 0)] }))).toBeUndefined()
  })

  it('falls back to the base or materials when it cannot go to a post or the threat', () => {
    const near = enemy('e1', 'grunt', 2, 3, 0)
    const s0 = started({ enemies: [near] })
    const ring = { ...s0.map.hexes['1,0']!, site: null }
    const map = { ...s0.map, hexes: { ...s0.map.hexes, '2,0': ring, '2,-1': ring } }
    const s = { ...s0, map }
    // 2 materials pay for a Barricade, so it heads for the post toward the threat.
    expect(goal(withPlayer(s, { materials: 2 }), 'defender')).toEqual({ q: 2, r: 0 })
    // 3 pay for Training I as well: the upgrade comes first, so it heads for the base.
    expect(goal(withPlayer(s, { materials: 3 }), 'defender')).toEqual({ q: 0, r: 0 })
    // No hex 2 from the base revealed yet: no post, so the base.
    expect(goal(withPlayer(s0, { materials: 2 }), 'defender')).toEqual({ q: 0, r: 0 })
    // 1 material pays for no defense: it gathers as the default bot does (the map edge here).
    const poor = withPlayer(s, { materials: 1 })
    expect(goal(poor, 'defender')).toEqual(goal(poor))
    expect(goal(poor, 'defender')).not.toEqual({ q: 0, r: 0 })
    // No threat: the same, even with materials for a defense.
    const calm = withPlayer({ ...s, enemies: [] }, { materials: 2 })
    expect(goal(calm, 'defender')).toEqual(goal(calm))
    // Combat with no threat: the base.
    expect(goal({ ...calm, phase: 'combat' }, 'defender')).toEqual({ q: 0, r: 0 })
  })

  it('threat takes the enemy nearest the base within range 4 (ties: the weaker, then id)', () => {
    const at = (...enemies: Enemy[]) => threat(started({ enemies }))?.id
    // 4 hexes off is a threat; 5 is not.
    expect(at(enemy('e1', 'grunt', 2, 4, 0))).toBe('e1')
    expect(at(enemy('e1', 'grunt', 2, 5, 0))).toBeUndefined()
    // Nearer wins over weaker.
    expect(at(enemy('e1', 'grunt', 1, 3, 0), enemy('e2', 'elite', 9, 2, 0))).toBe('e2')
    // Same distance: the weaker wins, whatever the order or id.
    expect(at(enemy('e1', 'elite', 9, 3, 0), enemy('e2', 'grunt', 1, 0, 3))).toBe('e2')
    expect(at(enemy('e2', 'grunt', 1, 0, 3), enemy('e1', 'elite', 9, 3, 0))).toBe('e2')
    // Same distance and health: the lower id wins, whatever the order.
    expect(at(enemy('e2', 'grunt', 2, 3, 0), enemy('e1', 'grunt', 2, 0, 3))).toBe('e1')
    expect(at(enemy('e1', 'grunt', 2, 0, 3), enemy('e2', 'grunt', 2, 3, 0))).toBe('e1')
  })

  it('guardPost takes the free hex 2 from the base nearest the enemy (ties: hex key)', () => {
    const s0 = started()
    const ring = { ...s0.map.hexes['1,0']!, site: null }
    // '2,0' is listed before '2,-1', so only the tie-break can put '2,-1' first.
    const hexes = { ...s0.map.hexes, '2,0': ring, '2,-1': ring, '0,2': ring, '3,0': ring }
    const s = { ...s0, map: { ...s0.map, hexes } }
    const post = (toward: { q: number; r: number }, ...enemies: Enemy[]) =>
      guardPost({ ...s, enemies }, toward)
    // Toward 4,-1: '2,0' and '2,-1' are both 2 off it; the lower hex key wins. '3,0' is 1 off it
    // but 3 from the base, so it is no post.
    expect(post({ q: 4, r: -1 })).toEqual({ q: 2, r: -1 })
    // Toward 3,0: '2,0' is 1 off it and beats the lower key.
    expect(post({ q: 3, r: 0 })).toEqual({ q: 2, r: 0 })
    // An enemy on a post: the next one; on both near posts: the far side of the ring.
    expect(post({ q: 4, r: -1 }, enemy('e1', 'grunt', 2, 2, -1))).toEqual({ q: 2, r: 0 })
    expect(
      post({ q: 4, r: -1 }, enemy('e1', 'grunt', 2, 2, -1), enemy('e2', 'grunt', 2, 2, 0)),
    ).toEqual({ q: 0, r: 2 })
  })

  it('repairs the base from its tile when the base is damaged', () => {
    const base = started().base
    const s = combat(['starter-gather', 'starter-build'], {
      base: { ...base, health: base.maxHealth - 3 },
    })
    expect(botChoice(s, defender)).toEqual({ type: 'playOption', card: 'c1', option: 0 })
  })

  it('off the base tile, repairs a damaged defense next to it, not one 2 hexes off', () => {
    const base = started().base
    const tower = (q: number, r: number, health: number) => ({
      id: 'd1',
      kind: 'tower',
      hex: { q, r },
      health,
      builder: 'p1',
    })
    const repair = { type: 'playOption', card: 'c1', option: 0 }
    const at = (patch: Partial<GameState>) =>
      withPlayer(combat(['starter-gather', 'starter-build'], patch), { hex: { q: 2, r: 0 } })
    // A damaged tower 1 hex away: repair it.
    expect(botChoice(at({ defenses: [tower(2, -1, 1)] }), defender)).toEqual(repair)
    // The same tower 2 hexes away, or 1 hex away at full health: nothing to mend here.
    expect(botChoice(at({ defenses: [tower(4, 0, 1)] }), defender)).not.toEqual(repair)
    expect(botChoice(at({ defenses: [tower(2, -1, 3)] }), defender)).not.toEqual(repair)
    // A damaged base is mended only from its tile.
    const hurtBase = { base: { ...base, health: base.maxHealth - 3 } }
    expect(botChoice(at(hurtBase), defender)).not.toEqual(repair)
  })

  it('engages with an enemy in range, keeping its Move cards', () => {
    const s = combat(['starter-move', 'starter-gather'], {
      enemies: [enemy('e1', 'grunt', 2, 2, 0)],
    })
    expect(botChoice(s, defender)).toEqual({ type: 'engage', card: 'c1', option: 0 })
  })

  it('moves toward the threat when no enemy is in range', () => {
    const s = combat(['starter-gather', 'starter-move'], {
      enemies: [enemy('e1', 'grunt', 2, 4, 0)],
    })
    expect(botChoice(s, defender)).toEqual({ type: 'playOption', card: 'c1', option: 0 })
  })

  it('with no enemy on the map, engages anyway, keeping its Move cards', () => {
    // No threat to move toward: a heal or guard Skill still works, so it engages.
    const none = combat(['starter-move', 'starter-gather'], { enemies: [] })
    expect(botChoice(none, defender)).toEqual({ type: 'engage', card: 'c1', option: 0 })
    // Only a Move card: it engages with that card rather than moving or discarding.
    const moveOnly = combat(['starter-move'], { enemies: [] })
    expect(botChoice(moveOnly, defender)).toEqual({ type: 'engage', card: 'c0', option: 1 })
  })

  it('heals when hurt, and keeps its heal cards for later when not', () => {
    const hurt = withPlayer(combat(['starter-gather', 'starter-rest']), { health: 10 })
    expect(botChoice(hurt, defender)).toEqual({ type: 'playOption', card: 'c1', option: 0 })
    const fine = combat(['starter-gather', 'starter-rest'])
    expect(botChoice(fine, defender)).toEqual({ type: 'engage', card: 'c0', option: 0 })
  })

  it('among enemies the hit defeats with equal dice, takes the one worth more experience', () => {
    // Both fall to 2 damage and neither rolled dice: the elite (4 experience) beats the nearer
    // grunt (1).
    const s = started({ enemies: [enemy('e1', 'elite', 1, 4, 0), enemy('e2', 'grunt', 1, 2, 0)] })
    expect(bestTarget(s, ['e1', 'e2'], 2)).toBe('e1')
  })

  it("counts the queued Skill's bonus damage when it picks a target", () => {
    // Strike deals 2: with 1 bonus it defeats e1 (3 health, far); without, neither falls and
    // the nearer e2 would win.
    const exchange = (step: 'targets' | 'resolve') => ({
      step,
      dice: [],
      rollsUsed: 1,
      rerollsLeft: 0,
      rerolled: [],
      bonusDamage: 0,
      ignoreHits: 0,
      assignments: [],
      queue: [{ skill: 'strike', use: 0, bonusDamage: 1 }],
      engage: { enemyDice: [] },
    })
    const s = (step: 'targets' | 'resolve') =>
      started({
        phase: 'combat',
        enemies: [enemy('e1', 'grunt', 3, 4, 0), enemy('e2', 'grunt', 4, 2, 0)],
        exchange: exchange(step),
      })
    const targets = [
      { type: 'chooseTarget', enemy: 'e2' },
      { type: 'chooseTarget', enemy: 'e1' },
    ] as const
    expect(defenderChoice(s('targets'), targets)).toEqual(targets[1])
    const resolves = [
      { type: 'resolveSkill', skill: 'strike', use: 0, enemy: 'e2' },
      { type: 'resolveSkill', skill: 'strike', use: 0, enemy: 'e1' },
    ] as const
    expect(defenderChoice(s('resolve'), resolves)).toEqual(resolves[1])
  })

  it("in an engagement's card step, plays a heal card when hurt, else ends the cards", () => {
    const cards = (health: number) =>
      withPlayer(
        started({
          phase: 'combat',
          exchange: {
            step: 'cards',
            dice: [],
            rollsUsed: 1,
            rerollsLeft: 0,
            rerolled: [],
            bonusDamage: 0,
            ignoreHits: 0,
            assignments: [],
            queue: [],
            engage: { enemyDice: [] },
          },
        }),
        { health, hand: [{ id: 'c0', def: 'starter-rest' }] },
      )
    const actions = [{ type: 'endCards' }, { type: 'playOption', card: 'c0', option: 0 }] as const
    expect(defenderChoice(cards(10), actions)).toEqual(actions[1])
    expect(defenderChoice(cards(cards(10).players[0]!.maxHealth), actions)).toEqual(actions[0])
  })

  it('plays the biggest heal and the longest Move first', () => {
    // Bandage heals 2, Field Medic 3.
    const hurt = withPlayer(combat(['bandage', 'field-medic']), { health: 10 })
    expect(botChoice(hurt, defender)).toEqual({ type: 'playOption', card: 'c1', option: 0 })
    // A Move 2 and a Move 4, the threat out of range: the Move 4.
    const far = combat(['starter-move', 'dash'], { enemies: [enemy('e1', 'grunt', 2, 4, 0)] })
    expect(botChoice(far, defender)).toEqual({ type: 'playOption', card: 'c1', option: 0 })
  })

  it('does not move when it already stands next to the threat', () => {
    // No damage Skill, so nothing is in range; the threat is next to the figure, so it engages
    // (keeping its Move card) rather than moving.
    const s = withPlayer(
      combat(['starter-move', 'starter-gather'], { enemies: [enemy('e1', 'grunt', 2, 2, 0)] }),
      { skills: [], hex: { q: 1, r: 0 } },
    )
    expect(botChoice(s, defender)).toEqual({ type: 'engage', card: 'c1', option: 0 })
  })
})
