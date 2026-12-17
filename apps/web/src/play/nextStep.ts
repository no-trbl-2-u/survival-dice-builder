import { cardStepText } from '@survival/content'
import {
  enemiesInRange,
  onBase,
  stepsOutOfReach,
  upgradesInReach,
  type Action,
  type GameState,
} from '@survival/engine'
import { defenseName } from '../map/places.ts'
import { engageInstruction, enemyLabel } from './engageView.ts'
import { ofType } from './targets.ts'

/** What the player does next: the phase it belongs to, and the step in plain words. */
export type NextStep = Readonly<{ phase: string; step: string }>

const EXCHANGE: Record<Exclude<NonNullable<GameState['exchange']>['step'], 'cards'>, string> = {
  roll: 'Keep dice, then roll again or stop rolling',
  reroll: 'Choose dice to reroll, or stop rerolling',
  assign: 'Select dice, then click a Skill they fit. Confirm when done',
  targets: 'Click a highlighted enemy on the map to target it',
  resolve: 'Resolve your fired Skills in any order',
}

/**
 * The banner line for the current decision, read from the state and its legal actions. The
 * engine decides what is legal; this only names it.
 */
export function nextStep(state: GameState, legal: readonly Action[]): NextStep {
  // In co-op the step names the player as an address: "Player 2, play a card from your hand".
  const coop = state.players.length > 1
  const step = (phase: string, text: string): NextStep => ({
    phase,
    step: coop
      ? `Player ${state.current + 1}, ${text.charAt(0).toLowerCase()}${text.slice(1)}`
      : text,
  })
  const has = (type: Action['type']) => legal.some((a) => a.type === type)

  if (state.phase === 'ended') return { phase: 'Run over', step: 'The base fell' }
  if (has('draftSkill')) return step('Skill draft', 'Choose a Skill to keep')
  if (has('replaceSkill')) return step('Skill draft', 'Choose a Skill to replace')
  if (has('returnStarter')) return step('Shop', 'Choose a starter card to return')
  if (state.unplaced.length > 0)
    return step(
      state.phase === 'setup' ? 'Setup' : 'Knocked out',
      'Click a highlighted base hex to place your figure',
    )
  const tower = ofType(legal, 'chooseTowerTarget')[0]
  if (tower)
    return step('Combat', `Choose which enemy the ${defenseName(state, tower.tower)} shoots`)
  // An engagement: the modal's own instruction, so the banner and the modal never disagree.
  if (state.exchange?.engage) return step('Engagement', engageInstruction(state))
  if (state.exchange) {
    const name = 'Combat'
    const far = state.exchange.step === 'assign' && !attackInReach(state)
    const text =
      state.exchange.step === 'cards'
        ? cardStepText(state.config, 'exchange')
        : EXCHANGE[state.exchange.step]
    return step(name, `${text}${far ? ' (no enemy is in range of your attack Skills)' : ''}`)
  }
  if (state.active?.kind === 'move') {
    const { hexesLeft, ignoreEnemyCost } = state.active
    const costly =
      stepsOutOfReach(state, hexesLeft, ignoreEnemyCost).length > 0
        ? `. A hex next to an enemy costs ${state.config.combat.moveCostNextToEnemy} movement, more than you have left`
        : ''
    return step(
      state.phase === 'combat' ? 'Combat' : 'Prepare',
      `Move: click a highlighted hex (${hexesLeft} movement left), or stop moving${costly}`,
    )
  }
  if (state.active?.kind === 'build') {
    if (has('buyUpgrade')) return step('Prepare', 'Build: buy a base upgrade, or stop building')
    const { buildsLeft, level } = state.active
    if (!has('build'))
      return step(
        'Prepare',
        onBase(state) && upgradesInReach(state, level).length === 0
          ? 'Build: no upgrade left here that this Build card can buy, so stop building'
          : 'Build: not enough materials for anything here, so stop building',
      )
    return step(
      'Prepare',
      `Build: click a highlighted hex (${buildsLeft} ${buildsLeft === 1 ? 'build' : 'builds'} left), or stop building`,
    )
  }
  if (state.phase === 'combat' && state.config.combat.model === 'engage')
    return step('Combat', cardStepText(state.config, 'engage'))
  if (state.phase === 'prepare') {
    // A base upgrade is only ever bought inside a Build (handled above), so a Shop card is the
    // only buy this line can name.
    const shop = has('buyCard') ? ', or buy on the Base tile' : ''
    return step('Prepare', `Play a card from your hand${shop}`)
  }
  return step(state.phase === 'combat' ? 'Combat' : 'Setup', 'Waiting')
}

/** True when at least 1 of the current player's attack Skills has an enemy in range. */
function attackInReach(state: GameState): boolean {
  const player = state.players[state.current]
  return (player?.skills ?? []).some((id) => {
    const effect = state.content.skills.find((s) => s.id === id)?.effect
    return effect?.kind === 'damage' && enemiesInRange(state, effect.range).length > 0
  })
}

/**
 * A Tower-target button: the enemy by kind and place seen from the Tower, and its health. The
 * Tower itself is not named again (the banner line already says which Tower shoots).
 *
 * @param state - the game state.
 * @param action - a `chooseTowerTarget` action.
 */
export function towerTargetLabel(
  state: GameState,
  action: Extract<Action, { type: 'chooseTowerTarget' }>,
): string {
  const tower = state.defenses.find((d) => d.id === action.tower)
  const enemy = state.enemies.find((e) => e.id === action.enemy)
  const max = state.content.enemies.enemies.find((x) => x.id === enemy?.kind)?.health
  const name = tower
    ? enemyLabel(state, action.enemy, tower.hex)
    : enemyLabel(state, action.enemy, { q: 0, r: 0 })
  const away = tower ? `${name.replace('on your hex', 'on its hex')} of the Tower` : name
  return `Shoot ${away}${enemy ? ` (health ${enemy.health}/${max ?? enemy.health})` : ''}`
}

/**
 * The legal actions the banner offers: those with no card, die, or hex to click, and the base
 * upgrades a Build on the base can buy (also on the Base panel, further down the page).
 */
export function bannerActions(legal: readonly Action[]): Action[] {
  return legal.filter(
    (a) =>
      a.type === 'stopMoving' ||
      a.type === 'stopBuilding' ||
      a.type === 'chooseTowerTarget' ||
      a.type === 'buyUpgrade' ||
      a.type === 'endCards',
  )
}
