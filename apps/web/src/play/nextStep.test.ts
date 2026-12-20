import { cardStepText, defaultContent } from '@survival/content'
import {
  applyAction,
  createGame,
  legalActions,
  type Action,
  type ActionType,
  type GameState,
} from '@survival/engine'
import { describe, expect, it } from 'vitest'
import { engageInstruction } from './engageView.ts'
import { bannerActions, nextStep } from './nextStep.ts'
import { COVERED } from './targets.ts'

const config = defaultContent.config
const MAP: ReadonlySet<ActionType> = new Set<ActionType>([
  'placeFigure',
  'moveTo',
  'build',
  'chooseTarget',
])

describe('nextStep', () => {
  it('names a tied Tower by its place, never by its id', () => {
    const start = createGame(config, 1)
    const placed = applyAction(start, { type: 'placeFigure', q: 0, r: 0 }).state
    const state = {
      ...placed,
      defenses: [{ id: 'd1', kind: 'tower', hex: { q: 0, r: -1 }, health: 3, builder: 'p1' }],
    }
    const legal: Action[] = [{ type: 'chooseTowerTarget', tower: 'd1', enemy: 'e1' }]
    const { phase, step } = nextStep(state, legal)
    expect(phase).toBe('Combat')
    expect(step).toMatch(
      /^Choose which enemy the Tower on .+, 1 hex north of the base center shoots$/,
    )
    expect(step).not.toContain('d1')
  })

  it('the engagement Combat card line offers discarding only when the rules allow it', () => {
    const start = createGame(config, 1)
    const placed = applyAction(start, { type: 'placeFigure', q: 0, r: 0 }).state
    const combat = { ...placed, phase: 'combat' as const, active: null, exchange: null }
    expect(nextStep(combat, []).step).toBe(cardStepText(config, 'engage'))
    expect(nextStep(combat, []).step).toMatch(/^Play or discard each card\. /)
    const must = {
      ...combat,
      config: { ...config, rulings: { ...config.rulings, mandatoryPlays: true } },
    }
    expect(nextStep(must, []).step).not.toMatch(/discard/)
  })

  it('names the Skill draft and the starter return after a Shop buy by their own steps', () => {
    const start = createGame(config, 1)
    const placed = applyAction(start, { type: 'placeFigure', q: 0, r: 0 }).state
    expect(nextStep(placed, [{ type: 'draftSkill', skill: 's' }])).toEqual({
      phase: 'Skill draft',
      step: 'Choose a Skill to keep',
    })
    expect(nextStep(placed, [{ type: 'replaceSkill', skill: 's' }])).toEqual({
      phase: 'Skill draft',
      step: 'Choose a Skill to replace',
    })
    expect(nextStep(placed, [{ type: 'returnStarter', card: 'c' }])).toEqual({
      phase: 'Shop',
      step: 'Choose a starter card to return',
    })
  })

  it('names the setup step, then Prepare once the figure is placed', () => {
    const s = createGame(config, 3)
    expect(nextStep(s, legalActions(s))).toEqual({
      phase: 'Setup',
      step: 'Click a highlighted base hex to place your figure',
    })
    const next = applyAction(s, legalActions(s)[0]!).state
    expect(nextStep(next, legalActions(next)).phase).toBe('Prepare')
  })

  it('the Prepare line names the Base tile when a buy is legal, like the Base panel', () => {
    const s = createGame(config, 3)
    const placed = applyAction(s, legalActions(s)[0]!).state
    const buy: Action[] = [{ type: 'buyCard', card: 'c1' }]
    expect(nextStep(placed, buy).step).toBe('Play a card from your hand, or buy on the Base tile')
    expect(nextStep(placed, []).step).toBe('Play a card from your hand')
    // From the engine itself: a Shop offer the player can afford on the base is a buyCard, and
    // no buyUpgrade is ever legal in Prepare outside a Build.
    const rich = {
      ...placed,
      shopOffers: placed.supplies.cards['1']!.slice(0, 1),
      players: placed.players.map((p) => ({ ...p, currency: 99 })),
    }
    const legal = legalActions(rich)
    expect(legal.some((a) => a.type === 'buyCard')).toBe(true)
    expect(legal.some((a) => a.type === 'buyUpgrade')).toBe(false)
    expect(nextStep(rich, legal).step).toBe('Play a card from your hand, or buy on the Base tile')
  })

  it('a Build on the base offers the affordable upgrades in the banner', () => {
    const s = createGame(config, 3)
    const placed = applyAction(s, legalActions(s)[0]!).state
    const building = {
      ...placed,
      active: { kind: 'build', buildsLeft: 1, costReduction: 0, level: 1 },
      players: placed.players.map((p) => ({ ...p, materials: 50 })),
    } as const
    const legal = legalActions(building)
    expect(nextStep(building, legal).step).toBe('Buy a base upgrade, or stop building')
    expect(bannerActions(legal).map((a) => a.type)).toContain('buyUpgrade')
  })

  it('a Build on the base with no upgrade in its reach says so, not "not enough materials"', () => {
    const s = createGame(config, 3)
    const placed = applyAction(s, legalActions(s)[0]!).state
    const building = (materials: number, upgrades: string[]) =>
      ({
        ...placed,
        upgrades,
        active: { kind: 'build', buildsLeft: 1, costReduction: 0, level: 1 },
        players: placed.players.map((p) => ({ ...p, materials })),
      }) as const
    const bought = building(50, ['shop-1', 'training-1'])
    expect(nextStep(bought, legalActions(bought)).step).toBe(
      'No upgrade left here that this Build card can buy, so stop building',
    )
    const poor = building(0, [])
    expect(nextStep(poor, legalActions(poor)).step).toBe(
      'Not enough materials to build anything here, so stop building',
    )
    // Off the base no upgrade is ever in reach, so the line is about materials, not upgrades.
    const away = {
      ...bought,
      players: bought.players.map((p) => ({ ...p, materials: 0, hex: { q: 3, r: -3 } })),
    }
    expect(nextStep(away, []).step).toBe(
      'Not enough materials to build anything here, so stop building',
    )
  })

  it('the Build banner names the unit of the builds left, singular for 1', () => {
    const s = createGame(config, 3)
    const placed = applyAction(s, legalActions(s)[0]!).state
    const legal: Action[] = [{ type: 'build', defense: 'wall', q: 0, r: -2 }]
    const building = (buildsLeft: number) =>
      ({ ...placed, active: { kind: 'build', buildsLeft, costReduction: 0, level: 1 } }) as const
    expect(nextStep(building(2), legal).step).toBe(
      'Click a highlighted hex to build (2 builds left), or stop building',
    )
    expect(nextStep(building(1), legal).step).toBe(
      'Click a highlighted hex to build (1 build left), or stop building',
    )
  })

  it('the Move banner says why a hex next to an enemy is not offered when the surcharge is on', () => {
    const start = createGame(config, 1)
    const placed = applyAction(start, { type: 'placeFigure', q: 0, r: 0 }).state
    const p = placed.players[0]!
    const moving = {
      ...placed,
      phase: 'prepare' as const,
      active: { kind: 'move', hexesLeft: 1, ignoreEnemyCost: false } as const,
      enemies: [{ id: 'e1', kind: 'grunt', hex: { q: 2, r: -1 }, health: 1 }],
      players: [{ ...p, hand: [], deck: [] }],
    } as GameState
    const surcharge = {
      ...moving,
      config: { ...config, combat: { ...config.combat, moveCostNextToEnemy: 2 } },
    }
    expect(nextStep(surcharge, legalActions(surcharge)).step).toBe(
      'Click a highlighted hex to move (1 movement left), or stop moving. ' +
        'A hex next to an enemy costs 2 movement, more than you have left',
    )
    expect(nextStep(moving, legalActions(moving)).step).toBe(
      'Click a highlighted hex to move (1 movement left), or stop moving',
    )
  })

  it('names the ended run, and a Move in the Combat phase under Combat', () => {
    const start = createGame(config, 1)
    const placed = applyAction(start, { type: 'placeFigure', q: 0, r: 0 }).state
    expect(nextStep({ ...placed, phase: 'ended' }, [])).toEqual({
      phase: 'Run over',
      step: 'The base fell',
    })
    const moving = {
      ...placed,
      active: { kind: 'move', hexesLeft: 2, ignoreEnemyCost: false } as const,
      enemies: [],
    } as GameState
    expect(nextStep({ ...moving, phase: 'combat' }, []).phase).toBe('Combat')
    expect(nextStep({ ...moving, phase: 'prepare' }, []).phase).toBe('Prepare')
  })

  it('Exchanges: the assign banner says when no enemy is in range of an attack Skill', () => {
    const exchange = { ...config, combat: { ...config.combat, model: 'exchange' as const } }
    let s = createGame(exchange, 7)
    for (
      let i = 0;
      i < 400 && !(s.exchange && !s.exchange.engage && s.exchange.step === 'assign');
      i++
    )
      s = applyAction(s, legalActions(s)[0] as Action).state
    expect(s.exchange?.step).toBe('assign')
    const far = ' (no enemy is in range of your attack Skills)'
    const player = s.players[s.current]!
    const attack = player.skills.some(
      (id) => s.content.skills.find((k) => k.id === id)?.effect.kind === 'damage',
    )
    expect(attack).toBe(true)
    const none = { ...s, enemies: [] }
    expect(nextStep(none, legalActions(none)).step.endsWith(far)).toBe(true)
    const near = { ...s, enemies: [{ id: 'e1', kind: 'grunt', hex: player.hex, health: 1 }] }
    expect(nextStep(near, legalActions(near)).step).not.toContain(far)
    const rolling = { ...none, exchange: { ...s.exchange!, step: 'roll' as const } }
    expect(nextStep(rolling, []).step).not.toContain(far)
  })

  it('names the seat in a multi-player run as an address, one colon only', () => {
    const s = createGame(config, 3, defaultContent, { players: 2 })
    const line = nextStep(s, legalActions(s))
    expect(line.step).toMatch(/^Player 1, [a-z]/)
    expect(`${line.phase}: ${line.step}`.match(/:/g)).toHaveLength(1)
    const solo = createGame(config, 3)
    expect(nextStep(solo, legalActions(solo)).step).toMatch(/^[A-Z]/)
  })

  it('co-op Prepare reads "Player 2, play a card from your hand"', () => {
    let s = createGame(config, 3, defaultContent, { players: 2 })
    for (let i = 0; i < 200 && !(s.phase === 'prepare' && s.current === 1 && !s.active); i++) {
      const next = legalActions(s)[0]
      if (!next) break
      s = applyAction(s, next).state
    }
    expect([s.phase, s.current, s.active]).toEqual(['prepare', 1, null])
    expect(nextStep(s, legalActions(s)).step).toMatch(/^Player 2, play a card from your hand/)
  })

  it('Combat v3: every legal action of a played-out engage run has a control', () => {
    const engage = { ...config, combat: { ...config.combat, model: 'engage' as const } }
    let s = createGame(engage, 5)
    for (let i = 0; i < 600 && s.phase !== 'ended'; i++) {
      const legal = legalActions(s)
      const banner = new Set(bannerActions(legal))
      for (const a of legal)
        expect(COVERED.has(a.type) || MAP.has(a.type) || banner.has(a)).toBe(true)
      expect(nextStep(s, legal).step).not.toBe('Waiting')
      s = applyAction(s, legal[i % legal.length] as Action).state
    }
  })

  it('every legal action of a played-out run has a control, a map target, or a banner button', () => {
    let s = createGame(config, 7)
    for (let i = 0; i < 400 && s.phase !== 'ended'; i++) {
      const legal = legalActions(s)
      const banner = new Set(bannerActions(legal))
      for (const a of legal)
        expect(COVERED.has(a.type) || MAP.has(a.type) || banner.has(a)).toBe(true)
      expect(nextStep(s, legal).step).not.toBe('Waiting')
      s = applyAction(s, legal[0] as Action).state
    }
  })

  it('Engagements: the assign banner names the End engagement button by its words', () => {
    const engage = { ...config, combat: { ...config.combat, model: 'engage' as const } }
    let s = createGame(engage, 5)
    let seen = false
    for (let i = 0; i < 600 && s.phase !== 'ended'; i++) {
      const legal = legalActions(s)
      if (s.exchange?.engage && s.exchange.step === 'assign') {
        const text = nextStep(s, legal).step
        expect(text).toContain('choose End engagement')
        expect(text).not.toContain('Finish engagement')
        seen = true
      }
      s = applyAction(s, legal[i % legal.length] as Action).state
    }
    expect(seen).toBe(true)
  })

  it('Engagements: the banner says what the modal says, and never points at the map', () => {
    const engage = { ...config, combat: { ...config.combat, model: 'engage' as const } }
    let s = createGame(engage, 5)
    const seen = new Set<string>()
    for (let i = 0; i < 600 && s.phase !== 'ended'; i++) {
      const legal = legalActions(s)
      if (s.exchange?.engage && legal.every((a) => a.type !== 'chooseTowerTarget')) {
        const text = nextStep(s, legal).step
        expect(text).toBe(engageInstruction(s))
        expect(text).not.toMatch(/map/i)
        seen.add(s.exchange.step)
      }
      s = applyAction(s, legal[i % legal.length] as Action).state
    }
    expect(seen.has('assign')).toBe(true)
  })

  it('Exchanges: the roll and assign banners name the Keep buttons and the Skill rows', () => {
    const exchange = { ...config, combat: { ...config.combat, model: 'exchange' as const } }
    let s = createGame(exchange, 7)
    const seen = new Set<string>()
    for (let i = 0; i < 400 && s.phase !== 'ended'; i++) {
      const legal = legalActions(s)
      const step = s.exchange && !s.exchange.engage ? s.exchange.step : null
      if (step === 'roll' || step === 'assign') {
        const text = nextStep(s, legal).step
        expect(text).not.toMatch(/Click dice|Skill slot/)
        if (step === 'roll') expect(text).toMatch(/^Keep dice, then roll again or stop rolling/)
        else expect(text).toMatch(/^Select dice, then click a Skill they fit\. Confirm when done/)
        seen.add(step)
      }
      s = applyAction(s, legal[0] as Action).state
    }
    expect([...seen].sort()).toEqual(['assign', 'roll'])
  })
})
