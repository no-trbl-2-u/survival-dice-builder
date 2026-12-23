import { defaultContent, milestoneIds } from '@survival/content'
import { describe, expect, it } from 'vitest'
import { csvField, toCsv } from './format.ts'
import {
  addEvents,
  EMPTY_TALLY,
  levelAt,
  MAX_ACTIONS,
  playRun,
  quantile,
  runBatch,
  summarize,
  upkeepPerCombat,
  type RunResult,
} from './run.ts'

const config = defaultContent.config

describe('playRun', () => {
  it('is deterministic per seed and plays to an end', () => {
    const a = playRun(config, 3)
    expect(playRun(config, 3)).toEqual(a)
    expect(a.cause).toBe('base')
    expect(a.baseCurve).toHaveLength(a.endRound)
    expect(a.levelCurve).toHaveLength(a.endRound)
    // One Combat per round; the run ends in the last round's Combat (phase 38).
    expect(a.tally.combats).toBe(a.endRound)
    expect(a.tally.placements).toBeGreaterThan(0)
    expect(a.tally.spillOvers).toBeLessThanOrEqual(a.tally.placements)
    // Each curve holds the value at the start of each round's Prepare.
    expect([a.endRound, a.baseCurve, a.enemyCurve, a.levelCurve, a.actions]).toEqual([
      5,
      [20, 25, 29, 25, 13],
      [0, 1, 3, 10, 20],
      [1, 1, 1, 1, 1],
      237,
    ])
    expect(a.skills).toEqual(['strike', 'shot', 'mend', 'guard', 'spark-burst', 'dodge'])
  })

  it('stops a stalled run at exactly MAX_ACTIONS per seat', () => {
    const stalled = playRun(config, 8, { policy: 'defender' })
    expect([stalled.cause, stalled.actions]).toEqual(['stalled', MAX_ACTIONS])
  })

  it('plays every seat with --seats', () => {
    const duo = playRun(config, 3, { seats: 2 })
    expect(duo.cause).toBe('base')
    expect(duo).not.toEqual(playRun(config, 3))
    // The Skills reported are seat 1's (seat 2 drafted dodge and spellblade).
    expect(duo.skills).toEqual(['strike', 'shot', 'mend', 'guard', 'spark-burst', 'cleave'])
  })

  it('the turtle policy never takes a figure off the Base tile and still plays to an end', () => {
    const turtle = playRun({ ...config, clock: { forcedRevealEvery: 3 } }, 5, { policy: 'turtle' })
    expect(turtle.cause).toBe('base')
  })
})

describe('runBatch', () => {
  it('plays consecutive seeds from firstSeed', () => {
    expect(runBatch(config, 2, 5)).toEqual([playRun(config, 5), playRun(config, 6)])
  })
})

describe('the default batch (engagements, designer 2026-10-09)', () => {
  it('matches the engagement summary on seeds 1-200', () => {
    expect(config.combat.model).toBe('engage')
    const s = summarize(runBatch(config, 200, 1), milestoneIds(config.milestones))
    // Spec v2 (phase 41): Build I buys tier I only, so no run buys 3 upgrades.
    expect([s.medianEndRound, s.middleHalf, s.minEndRound, s.maxEndRound]).toEqual([
      6,
      [5, 7],
      5,
      13,
    ])
    expect(s.causes).toEqual({ base: 200 })
    // Every milestone is listed, so the ones no run meets read 0 (rows 4, 78).
    expect(s.milestones).toEqual({
      'survive-round-5': 200,
      'survive-round-10': 4,
      'survive-round-15': 0,
      'defeat-elite': 39,
      'fire-arcane-rain': 0,
      'buy-upgrades': 0,
      'reveal-tiles': 0,
      'reach-level': 0,
    })
  }, 30_000) // 200 full runs: past the 5 s default when the gate runs every suite at once
})

describe('the defender batch (phase 36)', () => {
  it('defends the base: longer runs, more defeats and defenses than the default bot', () => {
    const d = summarize(runBatch(config, 200, 1, { policy: 'defender' }))
    const a = summarize(runBatch(config, 200, 1))
    expect([d.medianEndRound, d.middleHalf, d.minEndRound]).toEqual([12, [9, 22], 7])
    expect(d.errors).toBe(0)
    expect(d.stalled).toBe(53) // turtle-like: no new tiles, no new spawns (row 63)
    expect(d.medianEndRound).toBeGreaterThan(a.medianEndRound)
    expect(d.totals.enemiesDefeated).toBeGreaterThan(a.totals.enemiesDefeated)
    expect(d.totals.defensesBuilt).toBeGreaterThan(a.totals.defensesBuilt)
  }, 60_000)
})

describe('the exchange batch (hand of 5, OPEN-QUESTIONS row 71)', () => {
  it('matches the hand-5 exchange summary on seeds 1-200', () => {
    const exchange = { ...config, combat: { ...config.combat, model: 'exchange' as const } }
    const s = summarize(runBatch(exchange, 200, 1))
    expect([s.medianEndRound, s.middleHalf, s.minEndRound, s.maxEndRound]).toEqual([
      6,
      [6, 7],
      5,
      11,
    ])
    expect(s.causes).toEqual({ base: 200 })
    // Spec v2: enemies roll their record's enemy dice; the siege ends Combat.
    expect(s.milestones).toEqual({
      'survive-round-5': 200,
      'defeat-elite': 66,
      'survive-round-10': 4,
    })
  }, 30_000)
})

describe('summary maths', () => {
  it('quantile uses the nearest rank', () => {
    expect(quantile([1, 2, 3, 4], 0.5)).toBe(2)
    expect(quantile([1, 2, 3, 4, 5], 0.5)).toBe(3)
    expect(quantile([1, 2, 3, 4], 0.75)).toBe(3)
    expect(quantile([], 0.5)).toBeNaN()
    expect(quantile([1, 2, 3], 0)).toBe(1)
    // p past 1 clamps to the last value.
    expect(quantile([1, 2, 3], 2)).toBe(3)
  })

  it('summarize counts causes and errors', () => {
    const run = (endRound: number, cause: RunResult['cause']): RunResult => ({
      seed: endRound,
      endRound,
      cause,
      error: cause === 'error' ? 'boom' : null,
      baseHealth: 0,
      baseCurve: [],
      enemyCurve: [],
      levelCurve: [1, 1, 2],
      capReachedRound: null,
      level: 1,
      skills: [],
      milestones: ['survive-round-5'],
      actions: 1,
      tally: { ...EMPTY_TALLY, enemiesDefeated: 2 },
    })
    const s = summarize([run(9, 'base'), run(12, 'stalled'), run(15, 'error')])
    expect(s.medianEndRound).toBe(12)
    expect(s.errors).toBe(1)
    expect(s.causes).toEqual({ base: 1, stalled: 1, error: 1 })
    expect(s.milestones).toEqual({ 'survive-round-5': 3 })
    expect(summarize([run(9, 'base')], ['survive-round-5', 'reach-level']).milestones).toEqual({
      'survive-round-5': 1,
      'reach-level': 0,
    })
    expect(levelAt([run(9, 'base')], 3)).toBe(2)
    expect(levelAt([run(9, 'base')], 6)).toBeNaN()
    expect(s.totals).toEqual({ ...EMPTY_TALLY, enemiesDefeated: 6 })
  })

  it('summarize sorts end rounds, levels and cap rounds before taking ranks', () => {
    const run = (endRound: number, level: number, capReachedRound: number | null): RunResult => ({
      seed: endRound,
      endRound,
      cause: 'base',
      error: null,
      baseHealth: 0,
      baseCurve: [],
      enemyCurve: [],
      levelCurve: [],
      capReachedRound,
      level,
      skills: [],
      milestones: [],
      actions: 1,
      tally: EMPTY_TALLY,
    })
    const s = summarize([run(12, 3, 9), run(9, 1, null), run(15, 2, 4), run(12, 5, 7)])
    expect([s.minEndRound, s.maxEndRound, s.medianEndRound, s.middleHalf]).toEqual([
      9,
      15,
      12,
      [9, 12],
    ])
    expect(s.medianLevel).toBe(2)
    expect([s.capReached, s.medianCapRound]).toEqual([3, 7])
    expect(s.rounds).toEqual({ '9': 1, '12': 2, '15': 1 })
  })

  it('addEvents counts hits, cancelled dice, health, defeats, defenses, repairs, upgrades', () => {
    const t = addEvents(EMPTY_TALLY, [
      { type: 'enemyAttacked', rule: 'Combat v3', enemy: 'e1', player: 'p1', damage: 2 },
      {
        type: 'playerDamaged',
        rule: 'Combat v3',
        player: 'p1',
        toGuard: 1,
        toHealth: 1,
        health: 9,
      },
      { type: 'enemyDieCancelled', rule: 'Combat v3', enemy: 'e2', player: 'p1' },
      { type: 'enemyDefeated', rule: '9.1', enemy: 'e2', kind: 'grunt', by: 'p1' },
      { type: 'playerKnockedOut', rule: '14.2', player: 'p1', materialsLost: 0, currencyLost: 0 },
      {
        type: 'defenseBuilt',
        rule: '12.1',
        player: 'p1',
        defense: 'd1',
        kind: 'tower',
        hex: { q: 2, r: 0 },
        cost: 4,
      },
      {
        type: 'repaired',
        rule: 'Combat v3',
        player: 'p1',
        structure: 'base',
        amount: 2,
        health: 20,
      },
      {
        type: 'upgradeBought',
        rule: '11.2',
        player: 'p1',
        upgrade: 'training-1',
        cost: 3,
        baseHealth: 25,
      },
      { type: 'exchangeEnded', rule: 'Combat v3', player: 'p1' },
    ])
    expect(t).toEqual({
      hits: 1,
      cancelled: 1,
      healthLost: 1,
      knockouts: 1,
      enemiesDefeated: 1,
      defensesBuilt: 1,
      repaired: 2,
      upgradesBought: 1,
      placements: 0,
      spillOvers: 0,
      promotions: 0,
      combats: 0,
    })
  })

  it('addEvents counts table upkeep: placements, spill-overs, promotions (phase 38)', () => {
    const t = addEvents(EMPTY_TALLY, [
      {
        type: 'enemySpawned',
        rule: '7.3',
        enemy: 'e1',
        kind: 'grunt',
        hex: { q: 3, r: 0 },
        spilled: false,
      },
      {
        type: 'enemySpawned',
        rule: '9.8',
        enemy: 'e2',
        kind: 'grunt',
        hex: { q: 3, r: 1 },
        spilled: true,
      },
      { type: 'eliteReplaced', rule: '10.5', grunt: 'e1', elite: 'e3', hex: { q: 3, r: 0 } },
    ])
    expect([t.placements, t.spillOvers, t.promotions, t.combats]).toEqual([3, 1, 1, 0])
    expect(upkeepPerCombat({ ...t, combats: 2 })).toEqual({
      placements: 1.5,
      spillOvers: 0.5,
      promotions: 0.5,
    })
    expect(upkeepPerCombat(t).placements).toBeNaN()
  })
})

describe('CSV', () => {
  it('quotes fields with commas or quotes', () => {
    expect(csvField('a,b')).toBe('"a,b"')
    expect(csvField('say "hi"')).toBe('"say ""hi"""')
    expect(csvField('plain')).toBe('plain')
  })

  it('writes a header and 1 line per run', () => {
    const csv = toCsv([playRun(config, 1)])
    const lines = csv.trim().split('\n')
    expect(lines[0]).toMatch(/^seed,endRound,cause,/)
    expect(lines).toHaveLength(2)
  })
})
