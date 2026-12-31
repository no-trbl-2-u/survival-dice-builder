import type { Content } from './load.ts'
import type { GameConfig } from './schemas/config.ts'
import type { CombatOption, SkillEffect } from './schemas/effects.ts'
import { FaceSchema } from './schemas/primitives.ts'
import type { Site } from './schemas/tiles.ts'

/**
 * Rule text from one source: every rule phrase the site shows, built from a config. Components
 * read these and never write a rule or its number by hand, so a rule change in config changes
 * the copy with it. Pure: no I/O, no state.
 */

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Shares in words, as the Health on return help writes them (critique pass 86). */
const SHARE_WORDS: Readonly<Record<number, string>> = {
  1: 'all',
  2: 'half',
  3: 'one third',
  4: 'one quarter',
}

/** "half", or "one third": the share of maximum health a knocked-out player comes back with. */
const share = (divisor: number) => SHARE_WORDS[divisor] ?? `1/${divisor}`

/**
 * What a run is for, and what ends it.
 *
 * @rule 14.1
 */
export function goalText(): string {
  return 'Keep the base standing for as many rounds as you can. The run ends when the base falls.'
}

/**
 * What happens to a player at 0 health: when and where they come back, with what health, and
 * what they lose. The player picks the free base hex, as in the setup placement. A player who
 * finds no free base hex stays out 1 more round, as `returnKnockedOut` plays it.
 *
 * @rule 14.2, 14.4, core loop v2 (knockout), OPEN-QUESTIONS row 55
 */
export function knockoutText(config: GameConfig): string {
  const k = config.knockout
  const health = `${share(k.returnHealthDivisor)} of their maximum health, rounded up`
  const items = [k.loseMaterials && 'materials', k.loseCurrency && 'currency'].filter(Boolean)
  const lost = items.length > 0 ? ` They lose all their ${items.join(' and ')}.` : ''
  return `A player at 0 health is knocked out and comes back at the start of the next round on a free base hex of their choice, with ${health}. If no base hex is free, they stay out 1 more round.${lost}`
}

/**
 * How the map grows: stepping off its edge. When the new tile puts Lake or Mountain under the step,
 * the tile is still placed and the movement spent, but the figure stays where it was (`moveTo`,
 * OPEN-QUESTIONS row 61). Worded as the new tile's doing, so it does not read as a step the / map
 * item has just forbidden. Once the tile deck is empty, `legalMoves` offers no step off the edge
 * (10.3), so the line ends there.
 *
 * @rule core loop v2 (exploring), 10.1, 10.3, 3.4, OPEN-QUESTIONS row 61
 */
export function revealText(config: GameConfig): string {
  return `Step off the edge of the map to reveal a new tile. The step costs ${config.tiles.revealMoveCost} movement. If the new tile puts Lake or Mountain under that step, the tile is still placed and the movement spent, but you stay where you were. When the tile deck is empty, you cannot step off the edge.`
}

/**
 * Where the gathering nodes and spawn nodes come from, counted from the tile set: the Base tile
 * starts the map alone, and each revealed tile brings its printed sites. For the map line on /.
 *
 * @rule 3.5, Table 1, core loop v2 (base-only start)
 */
export function tileSitesText(content: Pick<Content, 'tiles'>): string {
  const sites = [
    ['gathering-node', 'gathering node', 'gathering nodes'],
    ['spawn-node', 'spawn node', 'spawn nodes'],
    ['elite-spawn-node', 'elite spawn node', 'elite spawn nodes'],
  ] as const
  const brings = (kind: 'countryside' | 'core') => {
    const tiles = content.tiles.filter((t) => t.kind === kind)
    const parts = sites.flatMap(([site, one, many]) => {
      const counts = tiles.map((t) => t.hexes.filter((h) => h.site === site).length)
      const low = Math.min(...counts)
      const high = Math.max(...counts)
      if (high === 0) return []
      if (low === high) return [plural(low, one, many)]
      if (low === 0) return [`up to ${plural(high, one, many)}`]
      return [`${low} ${high === low + 1 ? 'or' : 'to'} ${high} ${many}`]
    })
    if (parts.length === 0) return 'no gathering node or spawn node'
    const last = parts.pop()
    return parts.length > 0 ? `${parts.join(', ')} and ${last}` : `${last}`
  }
  return `The run starts with the Base tile alone, which has no gathering node or spawn node. Each Countryside tile brings ${brings('countryside')}. Each Core tile, drawn after them, brings ${brings('core')}.`
}

/**
 * What spawn nodes and elite spawn nodes get at each Combat, for the Enemies line on / and the
 * spawn options on /config: the same counts, seat scaling, ramp, new tile delay and range the
 * /tiles legend gives (`siteText`).
 *
 * @rule core loop v2 (spawning), 6.7, OPEN-QUESTIONS rows 64, 66, 68, 70
 */
export function spawnText(config: GameConfig): string {
  return `A spawn node ${spawnSiteText('grunt', config)}. An elite spawn node ${spawnSiteText('elite', config)}.`
}

/** What one kind of spawn node gets: "gets 1 grunt at each Combat", with the spawn options named. */
function spawnSiteText(enemy: 'grunt' | 'elite', config: GameConfig): string {
  const s = config.spawn
  const seats = s.perSeat ? ' for each 2 players, rounded up,' : ''
  const ramp =
    s.rampEvery === null
      ? ''
      : s.rampEvery === 1
        ? ', and 1 more each round after round 1'
        : `, and 1 more for every ${s.rampEvery} rounds after round 1`
  const delay =
    s.newTileDelay > 0
      ? `, from ${plural(s.newTileDelay, 'round', 'rounds')} after its tile is revealed`
      : ''
  const range =
    s.nodeRange === null
      ? ''
      : `, if a player figure, a Barricade, a Tower or any hex of the Base tile is within ${plural(s.nodeRange, 'hex', 'hexes')}`
  return `gets 1 ${enemy}${seats} at each Combat${ramp}${delay}${range}`
}

type Upgrades = Pick<Content, 'upgrades'>

/** The first upgrade of a base track: "Shop I" and its cost in materials. */
const firstUpgrade = (track: string, content: Upgrades) =>
  content.upgrades.find((u) => u.track === track && u.tier === 1)

/**
 * What a printed site does, for the site legend, as short sentences: "It gets 1 grunt at each
 * Combat.", with the seat scaling and the spawn ramp named when they are on (`spawnCount`). The
 * Base names the upgrades and what Shop I and Training I cost in materials (as / does), the Shop
 * and the Training Ground's Skill draft that Training I opens.
 * Buying a card uses no card (6.8), so the Shop sentence stands apart from the Build card one. A
 * gathering node gives the Materials sentence on / (`materialsText`), with the starter amount.
 *
 * @rule Table 1, 6.7, 6.8, 6.9, 7.3, 11.2, OPEN-QUESTIONS rows 59, 64, 66, 68, 70
 */
export function siteText(
  site: Site,
  config: GameConfig,
  content: Upgrades & Pick<Content, 'cards'>,
): string {
  if (site === 'base') {
    const shop = firstUpgrade('shop', content)
    const cards = shop
      ? ` Once ${shop.name} is bought, buy cards there with currency, without playing a card.`
      : ' Once the Shop opens, buy cards there with currency, without playing a card.'
    const training = firstUpgrade('training', content)
    const draft = training
      ? ` ${training.name} opens the Training Ground's Skill draft.`
      : " A Training upgrade opens the Training Ground's Skill draft."
    const costs = [shop, training]
      .filter((u) => u !== undefined)
      .map((u) => ` ${u.name} costs ${plural(u.cost, 'material', 'materials')}.`)
      .join('')
    const buy = costs
      ? `play a Build card to buy an upgrade with materials.${costs}`
      : 'play a Build card to buy upgrades.'
    return `The players defend it. Stand on the Base tile and ${buy}${cards}${draft}`
  }
  if (site === 'gathering-node') return materialsText(config, content)
  return `It ${spawnSiteText(site === 'spawn-node' ? 'grunt' : 'elite', config)}.`
}

/**
 * What raises the shared level, and what a new level gives, with each enemy's experience.
 *
 * @rule 8.1, 8.3, 8.4, 8.5, 18.1, OPEN-QUESTIONS row 17
 */
export function levelText(config: GameConfig, content: Enemies): string {
  const { firstStep, stepIncrease, levelPerEliteSpawn, eliteBonus } = config.experience
  const gains = content.enemies.enemies
    .map(
      (e) =>
        `${withArticle(e.name.toLowerCase())} ${e.experience + (e.id === 'elite' ? eliteBonus : 0)}`,
    )
    .join(', ')
  const steps =
    stepIncrease === 0
      ? `Level 2 needs ${firstStep} experience, and each next level needs ${firstStep} more`
      : `Level 2 needs ${firstStep} experience, level 3 needs ${firstStep + stepIncrease} more, level 4 needs ${firstStep + 2 * stepIncrease} more and each next step grows by ${stepIncrease}`
  const raise = levelPerEliteSpawn
    ? 'The level rises by 1 each time an elite spawns.'
    : `Each defeated enemy gives experience to all players (${gains}). ${steps}.`
  const max = config.options.maxLevel
  const cap = max === null ? '' : ` The level stops at ${max}.`
  return `The players share one level. ${raise} At each new level, every player gets 1 more action die.${cap}`
}

/**
 * The /config line for an Experience field. The first field of the section gets the whole
 * `levelText` line; each other field gets only the sentence about its own value, so a screen
 * reader does not hear the section line once per field. A note follows when the field does not
 * act because the level rises with elite spawns.
 *
 * @param key - the field's key under `experience`: "firstStep", "stepIncrease", ...
 * @rule 8.1, 8.3, 8.5, OPEN-QUESTIONS row 17
 */
export function levelFieldText(key: string, config: GameConfig, content: Enemies): string | null {
  const { firstStep, stepIncrease, levelPerEliteSpawn, eliteBonus } = config.experience
  const off = levelPerEliteSpawn
    ? ' Not in play: the level rises by 1 each time an elite spawns.'
    : ''
  if (key === 'firstStep') return levelText(config, content)
  if (key === 'stepIncrease') {
    const steps =
      stepIncrease === 0
        ? `Each level after level 2 needs ${firstStep} more experience.`
        : `Level 3 needs ${firstStep + stepIncrease} more experience, level 4 needs ${firstStep + 2 * stepIncrease} more and each next step grows by ${stepIncrease}.`
    return `${steps}${off}`
  }
  if (key === 'eliteBonus') {
    const elite = content.enemies.enemies.find((e) => e.id === 'elite')
    if (!elite) return null
    return `A defeated elite gives ${elite.experience + eliteBonus} experience.${off}`
  }
  if (key === 'levelPerEliteSpawn')
    return levelPerEliteSpawn
      ? 'The level rises by 1 each time an elite spawns. Experience does not raise the level.'
      : 'Experience raises the level. An elite spawn does not.'
  return null
}

/**
 * The /config line for a Knockout field. The first field of the section gets the whole
 * `knockoutText` line; each other field gets only the sentence about its own value.
 *
 * @param key - the field's key under `knockout`: "returnHealthDivisor", "loseMaterials", ...
 * @rule 14.2, 14.4
 */
export function knockoutFieldText(key: string, config: GameConfig): string | null {
  const k = config.knockout
  if (key === 'returnHealthDivisor') return knockoutText(config)
  if (key === 'loseMaterials')
    return k.loseMaterials
      ? 'A knocked-out player loses all their materials.'
      : 'A knocked-out player keeps their materials.'
  if (key === 'loseCurrency')
    return k.loseCurrency
      ? 'A knocked-out player loses all their currency.'
      : 'A knocked-out player keeps their currency.'
  return null
}

/**
 * How the Shop opens, what pays for its cards (each enemy's currency), and when a player can buy.
 *
 * @rule 6.8, 8.2, 11.2, Table 6
 */
export function shopText(
  config: GameConfig,
  content: Pick<Content, 'cards' | 'upgrades' | 'enemies'>,
): string {
  const shop = firstUpgrade('shop', content)
  const open = shop
    ? `Stand on the Base tile and buy ${shop.name} (play a Build card and pay ${plural(shop.cost, 'material', 'materials')}) to open the Shop`
    : 'Open the Shop from the Base tile'
  const when =
    config.rulings.shopTiming === 'prepare-only'
      ? 'while you stand on the Base tile in the Prepare phase'
      : 'at any time you stand on the Base tile'
  const pay = cardPriceText(config, content) ?? 'Pay for cards with currency'
  return `${open} with ${plural(config.shop.offers, 'card offer', 'card offers')}. ${pay}, which you get for each enemy you defeat (${currencyGains(content)}). Buy ${when}.`
}

/**
 * What a Shop card costs, from the card records of each Shop tier a run can buy: "A card costs 3
 * currency", or "A card costs 3 currency (5 once Shop II opens)" when a higher tier is in reach.
 * The Shop offers cards from its highest open level (row 41). Null when a reachable level's
 * cards do not share one cost.
 *
 * @rule 6.8, 13.1, Table 6, OPEN-QUESTIONS rows 41 and 78
 */
export function cardPriceText(
  config: GameConfig,
  content: Pick<Content, 'cards' | 'upgrades'>,
): string | null {
  const tiers = upgradesReachable(config, content)
    .filter((u) => u.track === 'shop')
    .sort((a, b) => a.tier - b.tier)
  const prices = tiers.map((u) => {
    const costs = new Set(content.cards.filter((c) => c.level === u.opensLevel).map((c) => c.cost))
    return costs.size === 1 ? [...costs][0] : null
  })
  const [first, ...rest] = prices
  if (first === undefined || first === null || rest.some((p) => p === null)) return null
  const later = tiers
    .slice(1)
    .map((u, i) => `${prices[i + 1]} once ${u.name} opens`)
    .join(', ')
  return `A card costs ${first} currency${later ? ` (${later})` : ''}`
}

/**
 * Each enemy's currency from the enemy records ("a grunt 1, an elite 4"), shared by the Shop
 * and Defenses lines so neither names the currency without its amounts.
 *
 * @rule 8.2, Table 6
 */
function currencyGains(content: Pick<Content, 'enemies'>): string {
  return content.enemies.enemies
    .map((e) => `${withArticle(e.name.toLowerCase())} ${e.currency}`)
    .join(', ')
}

/**
 * How the Training Ground opens, when its Skill draft happens, and where the unkept Skills go.
 *
 * @rule 10.8, 11.6, 11.7, Table 6
 */
export function trainingText(config: GameConfig, content: Upgrades): string {
  const training = firstUpgrade('training', content)
  const open = training
    ? `Stand on the Base tile and buy ${training.name} (play a Build card and pay ${plural(training.cost, 'material', 'materials')}) to open the Training Ground`
    : 'Open the Training Ground from the Base tile'
  return `${open}: ${draftWhenText(config)}.${draftKeptText(config)} ${draftPoolText(config)}`
}

/**
 * Where a kept Skill goes: a free draft slot beside the starter Skills, and what happens once
 * every draft slot is full (the replaced Skill goes to the bottom of its supply, never to the pool).
 * Starts with a space; with 0 draft slots, says no player drafts.
 *
 * @rule 11.7, 11.9
 */
function draftKeptText(config: GameConfig): string {
  const n = config.player.draftSlots
  if (n === 0) return ` ${draftSlotsText(config)}`
  const starters = config.player.starterSkills.length
  const slots = n === 1 ? 'your 1 draft slot' : `one of your ${n} draft slots`
  const beside =
    starters > 0 ? `, beside your ${plural(starters, 'starter Skill', 'starter Skills')}` : ''
  const full =
    config.rulings.fullBoardDraft === 'skip'
      ? 'you have no Skill draft'
      : `it replaces one of your drafted Skills. You choose which. The replaced Skill goes to the bottom of its supply${config.draft.unpicked === 'pool' ? ', not to your pool' : ''}. A starter Skill is never replaced`
  return ` The Skill you keep goes in ${slots}${beside}. With ${n === 1 ? 'that slot' : `all ${n}`} full, ${full}.`
}

/** "at the end of rounds 2, 4, 6 and so on, you look at 2 new Skills plus your pool and keep 1". */
function draftWhenText(config: GameConfig): string {
  const n = config.draft.everyNRounds
  const when =
    n === 1
      ? 'at the end of every round'
      : `at the end of rounds ${n}, ${2 * n}, ${3 * n} and so on`
  const shown =
    config.draft.unpicked === 'pool'
      ? `${plural(config.draft.reveal, 'new Skill', 'new Skills')} plus your pool`
      : plural(config.draft.reveal, 'Skill', 'Skills')
  return `${when}, you look at ${shown} and keep 1`
}

/**
 * The /play Base panel line while the Training Ground is closed: which upgrade opens it, when
 * its Skill draft happens, and where the unkept Skills go (so "your pool" is explained).
 *
 * @rule 10.8, 11.6, 11.7, Table 6
 */
export function trainingClosedText(config: GameConfig, content: Upgrades): string {
  const training = firstUpgrade('training', content)
  const open = training
    ? `The Training Ground opens when you buy the ${training.name} upgrade`
    : 'The Training Ground opens from the Base tile'
  return `${open}. Then, ${draftWhenText(config)}. ${draftPoolText(config)}`
}

/**
 * The /play Base panel line once the Training Ground is open: the round whose end holds the next
 * Skill draft. The draft runs at the end of every round divisible by `draft.everyNRounds`; once
 * every player has drafted in such a round, the next one is `everyNRounds` later.
 *
 * @param round - the current round.
 * @param draftedThisRound - true when every player has already drafted this round.
 * @rule 10.8, 11.6
 */
export function nextDraftText(
  config: GameConfig,
  round: number,
  draftedThisRound: boolean,
): string {
  const n = config.draft.everyNRounds
  const due = Math.ceil(round / n) * n
  const next = due === round && draftedThisRound ? round + n : due
  return next === round
    ? `Next Skill draft: at the end of this round (round ${round}).`
    : `Next Skill draft: at the end of round ${next}.`
}

/**
 * A Gather card's top half: where it gathers, what it spends, and that an enemy on the hex blocks
 * it (6.9).
 *
 * @param amount - the card's materials.
 * @rule 6.7, 6.9, Table 1, OPEN-QUESTIONS rows 20, 59, 67
 */
export function gatherText(amount: number, config: GameConfig): string {
  const off = config.gather.offNodeAmount
  if (!config.rulings.gatherNeedsNode)
    return `Gather ${amount} on any hex with no enemy on it (an unspent gathering node is spent)`
  const elsewhere = off > 0 ? `; ${off} on any other hex with no enemy on it` : ''
  return `Gather ${amount} on an unspent gathering node with no enemy on it (the node is spent)${elsewhere}`
}

/**
 * Where materials come from, for the Materials line on /: any card's Gather option (Shop cards
 * gather too), the starter deck's Gather card and its amount as the example, where a Gather
 * option works (never with an enemy on the hex, 6.9), and that a node gives its materials once
 * and is then spent for the rest of the run.
 *
 * @rule 6.7, 6.9, Table 1, OPEN-QUESTIONS rows 20, 59, 67
 */
export function materialsText(config: GameConfig, content: Pick<Content, 'cards'>): string {
  const preset = config.deck.presets.find((p) => p.id === config.deck.preset)
  const starters = [
    ...new Map(
      (preset?.cards ?? []).flatMap((entry) => {
        const card = content.cards.find((c) => c.id === entry.card)
        return card?.top.kind === 'gather'
          ? [
              [
                `${card.name}|${card.top.amount}`,
                { name: card.name, amount: card.top.amount },
              ] as const,
            ]
          : []
      }),
    ).values(),
  ]
  const [only] = starters
  const example =
    starters.length === 1 && only !== undefined
      ? ` (${plural(only.amount, 'material', 'materials')} for the starter ${only.name} card)`
      : ''
  if (!config.rulings.gatherNeedsNode)
    return `Play a card's Gather option on any hex with no enemy on it to get its materials${example}. A gathering node it is played on gives materials once.`
  const off = config.gather.offNodeAmount
  const elsewhere =
    off > 0
      ? ` On any other hex with no enemy on it, a Gather option gets ${plural(off, 'material', 'materials')}.`
      : ''
  return `Play a card's Gather option on a gathering node with no enemy on it to get its materials${example}. Each node gives its materials once, then it is spent for the rest of the run.${elsewhere}`
}

/** "a grunt rolls 1, an elite 2": each enemy's enemy dice, from the enemy content. */
const enemyDiceText = (content: Enemies) =>
  content.enemies.enemies
    .filter((e) => e.dice > 0)
    .map((e, i) => `${withArticle(e.name.toLowerCase())}${i === 0 ? ' rolls' : ''} ${e.dice}`)
    .join(', ')

/**
 * How a Combat plays under a Combat model, and when it ends, with each enemy's enemy dice. An
 * engagement starts anywhere; only the enemies next to you roll, and a Skill reaches any enemy
 * in its range. The Engage line says how many times you may roll (keep some dice, roll the rest), then names the
 * enemy die faces and their damage before it says when the dice hit. With `guard: false` it
 * leaves out how guard works, for a page whose starter line already says it (/).
 *
 * @rule 7, 7.8, 9.5, 9.6, Table 4, Table 5 (Spec v2)
 */
export function combatText(
  config: GameConfig,
  model: GameConfig['combat']['model'],
  content: Enemies & Pick<Content, 'cards'>,
  { guard = true }: Readonly<{ guard?: boolean }> = {},
): string {
  if (model === 'exchange') {
    return 'In each exchange you draw a new hand, roll, play cards and fire Skills. Then each enemy next to you that targets you rolls its enemy dice at you. The exchanges go on until every deck is empty.'
  }
  const dice = enemyDiceText(content)
  const holders = engageCardNames(config, content)
  return (
    `Play a card's Engage option${holders ? ` (on ${holders})` : ''} to start an engagement, even with no enemy near. ` +
    `You roll your dice from where you stand, and each enemy next to you rolls its enemy dice.${dice ? ` ${dice.charAt(0).toUpperCase()}${dice.slice(1)}.` : ''} ` +
    'A Skill can hit any enemy within its range, not only the enemies next to you. ' +
    `${rollsText(config)} ` +
    'Put your dice on your Skills one at a time. ' +
    `${enemyDieText(config)} ${enemyHitText(config, { guard })}${guard ? ' Any guard you have left is lost when the engagement ends.' : ''} ` +
    combatEndText(config)
  )
}

/**
 * What happens on the board as Combat opens, before any card is played: the enemies move, the
 * spawn nodes and elite spawn nodes spawn, then each attacking defense shoots, as `startCombat`
 * chains them. It opens the Combat step on /, so the step reads in the order the engine plays it.
 *
 * @rule 7.5, 7.3, 7.6, 12.3 (Spec v2)
 */
export function combatOpenText(content: Pick<Content, 'defenses'>): string {
  const shooters = content.defenses.filter((d) => d.attack).map((d) => d.name)
  const shoot = shooters.length > 0 ? ` and each ${shooters.join(' and each ')} shoots` : ''
  return `First the enemies move, then the spawn nodes and elite spawn nodes spawn${shoot}.`
}

/**
 * What a card's Repair option heals, as `repair` plays it: the base when the player stands on
 * the Base tile, otherwise the most damaged defense on or next to the player's hex, never above
 * full health. The Combat line on /.
 *
 * @rule 12.5, 7.7 (Spec v2)
 */
export function repairText(): string {
  return "A card's Repair option gives the base that much health when you stand on the Base tile. Anywhere else it goes to the most damaged defense on or next to your hex. Nothing heals above full health."
}

/**
 * When the enemy dice of an engagement hit, whose dice hit, and what takes the damage. With
 * `guard: false` it leaves out that guard takes the damage first.
 *
 * @rule 7.8 steps 7-8 (Spec v2), OPEN-QUESTIONS row 72
 */
export function enemyHitText(
  config: GameConfig,
  { guard = true }: Readonly<{ guard?: boolean }> = {},
): string {
  const defeated =
    config.combat.engage.defeatedDice === 'hit'
      ? 'even the dice of an enemy you defeated'
      : 'except the dice of an enemy you defeated'
  const order = guard ? ' Your guard takes the damage first, then your health.' : ''
  return `When you choose End engagement or no dice are left to place, the enemy dice hit you at once, ${defeated}.${order}`
}

/** Each enemy die face as the die line names it. */
const FACE_NAME = { hit: 'Hit', miss: 'Miss', special: 'Special' } as const

/**
 * The faces of an enemy die and the damage of each: "An enemy die has 2 Hit faces, 3 Miss faces
 * and 1 Special face. A Hit deals 1 damage, a Special 2, a Miss none."
 *
 * @rule Spec v2 Table 4
 */
export function enemyDieText(config: GameConfig): string {
  const { enemyDie, hitDamage, specialDamage } = config.combat.engage
  const faces = (['hit', 'miss', 'special'] as const)
    .map((face) => [face, enemyDie.filter((f) => f === face).length] as const)
    .filter(([, n]) => n > 0)
    .map(([face, n]) => plural(n, `${FACE_NAME[face]} face`, `${FACE_NAME[face]} faces`))
  const list =
    faces.length > 1 ? `${faces.slice(0, -1).join(', ')} and ${faces[faces.length - 1]}` : faces[0]
  return `An enemy die has ${list}. A Hit deals ${hitDamage} damage, a Special ${specialDamage}, a Miss none.`
}

type Enemies = Pick<Content, 'enemies'>

/**
 * The starter deck's cards that carry an Engage Combat option, by name: "Move and Gather".
 *
 * @rule 6.7, 7.8 (Spec v2)
 */
function engageCardNames(config: GameConfig, content: Pick<Content, 'cards'>): string {
  const preset = config.deck.presets.find((p) => p.id === config.deck.preset)
  const names = (preset?.cards ?? []).flatMap((entry) => {
    const card = content.cards.find((c) => c.id === entry.card)
    return card?.combat?.some((option) => option.kind === 'engage') ? [card.name] : []
  })
  const unique = [...new Set(names)]
  return unique.length > 1
    ? `${unique.slice(0, -1).join(', ')} and ${unique[unique.length - 1]}`
    : (unique[0] ?? '')
}

/** "a grunt" or "an elite". */
const withArticle = (word: string) => `${/^[aeiou]/i.test(word) ? 'an' : 'a'} ${word}`

/**
 * The siege step: how the base and its defenses take damage at the end of Combat (both Combat
 * models), with each enemy record's siege damage.
 *
 * @rule 7.10-7.12, 9.5, Table 5 (Spec v2)
 */
export function siegeText(content: Enemies): string {
  const damage = content.enemies.enemies
    .filter((e) => e.siege > 0)
    .map(
      (e, i) =>
        `${withArticle(e.name.toLowerCase())}${i === 0 ? ` deals ${e.siege} damage` : ` ${e.siege}`}`,
    )
    .join(', ')
  return `When Combat ends, each enemy next to a Barricade, a Tower or the base hits one of them, even when next to a player. It hits a Barricade first, then a Tower, then the base.${damage ? ` ${damage.charAt(0).toUpperCase()}${damage.slice(1)}.` : ''}`
}

/**
 * What each defense costs and does (a Tower attacks after the enemies move and spawn, as
 * `startCombat` chains them, and its builder picks between equally near enemies, as
 * `chooseTowerTarget` plays it), that no enemy can enter a defense hex (as `enemyCanEnter`
 * plays it, for every defense, not only those with `blocksEnemies`), who gets the enemy's
 * currency, and how much, when an attacking defense defeats an enemy, and the base's health
 * as `baseText` states it (its starting health and what each base upgrade adds): the
 * Defenses line on /.
 *
 * @rule 8.2, 9.8, 11.3, 12.1, 12.3, Table 7, 11, OPEN-QUESTIONS rows 27, 35, 40, 53
 */
export function defenseText(
  config: GameConfig,
  content: Pick<Content, 'defenses' | 'enemies' | 'cards' | 'upgrades'>,
): string {
  const lines = content.defenses.map((d) => {
    const effects = [
      d.attack &&
        `at each Combat, after the enemies move and spawn, it deals ${d.attack.damage} damage to the nearest enemy within ${plural(d.attack.range, 'hex', 'hexes')} (when 2 are equally near, the player who built it chooses)`,
    ].filter(Boolean)
    const effect = effects.length > 0 ? `; ${effects.join(', and ')}` : ''
    const pays = d.attack
      ? ` When ${withArticle(d.name)} defeats an enemy, the player who built it gets that enemy's currency (${currencyGains(content)}).`
      : ''
    return `${/^[aeiou]/i.test(d.name) ? 'An' : 'A'} ${d.name} costs ${plural(d.cost, 'material', 'materials')} and has ${d.health} health${effect}.${pays}`
  })
  if (content.defenses.length > 0) lines.push('No enemy can enter a hex with a defense on it.')
  return [...lines, baseText(config, content)].join(' ')
}

/**
 * How a hand empties in an engagement Combat, and when the Combat ends.
 *
 * @rule 6.2, Combat v3 (engagements), OPEN-QUESTIONS row 10
 */
export function combatEndText(config: GameConfig): string {
  const play = config.rulings.mandatoryPlays ? 'Play each card' : 'Play or discard each card'
  return `${play}. Cards you do not play yet stay in your hand between engagements, and Combat ends when every hand and deck is empty.`
}

/**
 * The step line when a player has cards to play: in an exchange, or in an engagement Combat.
 *
 * @rule 6.2, 7.8 step 5, OPEN-QUESTIONS row 10
 */
export function cardStepText(config: GameConfig, model: GameConfig['combat']['model']): string {
  const discard = !config.rulings.mandatoryPlays
  if (model === 'exchange')
    return discard ? 'Play or discard each card in your hand' : 'Play each card in your hand'
  return `${discard ? 'Play or discard each card' : 'Play each card'}; Engage starts an engagement where you stand`
}

/** Each tie-break target as the order sentence names it: "a player, then a Tower, ...". */
const TARGET_NAME: Record<GameConfig['rulings']['targetTieBreak'][number], string> = {
  player: 'a player',
  tower: 'a Tower',
  barricade: 'a Barricade',
  base: 'the base',
}

/**
 * Each enemy's health, from the enemy content: "A grunt has 2 health, an elite 14."
 *
 * @rule Table 5 (Spec v2)
 */
export function enemyHealthText(content: Enemies): string {
  const list = content.enemies.enemies
    .map(
      (e, i) =>
        `${withArticle(e.name.toLowerCase())}${i === 0 ? ' has' : ''} ${e.health}${i === 0 ? ' health' : ''}`,
    )
    .join(', ')
  return list === '' ? '' : `${list.charAt(0).toUpperCase()}${list.slice(1)}.`
}

/**
 * Which target an enemy heads for: the nearest Barricade, Tower or base hex, or a player only
 * when much nearer.
 * The short form / prints; {@link targetOrderText} adds the tie-break order.
 *
 * @rule 9.3, OPEN-QUESTIONS row 56
 */
export function targetText(config: GameConfig): string {
  const pull = config.rulings.playerPullDistance
  return pull === 0
    ? 'Enemies head for the nearest Barricade, Tower, base hex or player.'
    : `Enemies head for the nearest Barricade, Tower or base hex and turn to a player only when the player is at least ${plural(pull, 'hex', 'hexes')} nearer.`
}

/**
 * What a step next to an enemy costs, and that no step enters an enemy's hex: "You cannot move
 * into a hex that has an enemy, and a step onto a hex next to an enemy costs 1 movement, the same
 * as each step." Above 1 it names the cost and the cards that ignore it (Blink).
 *
 * @rule 6.9 (Spec v2), Table 8 (Blink), OPEN-QUESTIONS row 76
 */
export function moveCostText(config: GameConfig, content: Pick<Content, 'cards'>): string {
  const cost = config.combat.moveCostNextToEnemy
  const head =
    'You cannot move into a hex that has an enemy, and a step onto a hex next to an enemy costs'
  if (cost === 1) return `${head} 1 movement, the same as each step.`
  const ignore = content.cards
    .filter((c) => c.top.kind === 'move' && c.top.ignoreEnemyCost)
    .map((c) => c.name)
  const skip =
    ignore.length > 0
      ? `; ${ignore.join(' and ')} ${ignore.length === 1 ? 'ignores' : 'ignore'} that cost`
      : ''
  return `${head} ${cost} movement instead of 1${skip}.`
}

/**
 * How many times a player rolls dice in one engagement: "In an engagement you roll all your
 * dice, then keep the dice you want and roll the others again, up to 3 rolls in all. The enemy
 * dice roll only once, and a card's Reroll does not count as a roll."
 *
 * @rule 7.8 steps 2-3, 7.8 step 6 (Spec v2)
 */
export function rollsText(config: GameConfig): string {
  const n = config.combat.maxRolls
  const own =
    n === 1
      ? 'In an engagement you roll all your dice once and do not roll them again.'
      : `In an engagement you roll all your dice, then keep the dice you want and roll the others again, up to ${n} rolls in all.`
  return `${own} The enemy dice roll only once, and a card's Reroll does not count as a roll.`
}

/**
 * How far an enemy moves at each Combat: "At each Combat, before the spawn nodes and elite spawn
 * nodes spawn, each enemy, oldest first, moves up to 2 hexes toward its target and stops next to it."
 *
 * @rule 7.5
 */
export function enemyMoveText(config: GameConfig): string {
  return `At each Combat, before the spawn nodes and elite spawn nodes spawn, each enemy, oldest first, moves up to ${plural(config.combat.enemyMoveHexes, 'hex', 'hexes')} toward its target and stops next to it.`
}

/**
 * Which target an enemy heads for: the nearest structure, a player only when much nearer, and
 * the tie-break order only between tied targets. With a pull, a player counts as that many hexes
 * farther (`rankDistance`), so a player exactly that many hexes nearer ties with a structure and
 * the tie-break decides.
 *
 * @rule 9.3, OPEN-QUESTIONS rows 15, 56
 */
export function targetOrderText(config: GameConfig): string {
  const order = config.rulings.targetTieBreak.map((t) => TARGET_NAME[t]).join(', then ')
  const pull = config.rulings.playerPullDistance
  if (pull === 0) return `${targetText(config)} Between equally near targets they pick ${order}.`
  return `${targetText(config)} A player exactly ${plural(pull, 'hex', 'hexes')} nearer ties with a structure. Between tied targets they pick ${order}.`
}

/**
 * The starter-return dialog's line: a bought card sends a starter card away. In co-op the dialog
 * passes the seat name ("Player 2"), so the line names the player the dialog names.
 *
 * @rule 18.1 (bought cards replace a starter)
 */
export function returnStarterText(seat?: string): string {
  return seat
    ? `${seat} bought a card, so a starter card leaves ${seat}'s deck for good.`
    : 'You bought a card, so a starter card leaves your deck for good.'
}

/**
 * The starter-return dialog's title: the choice it asks for.
 *
 * @rule 18.1 (bought cards replace a starter)
 */
export function returnStarterTitle(): string {
  return 'Return a starter card'
}

/**
 * The /play footer's settings group legend: Sound, 3D dice and Allow undo are player settings,
 * apart from the run actions beside them. Presentation only; no rule reads it.
 */
export function playSettingsTitle(): string {
  return 'Settings'
}

/**
 * The question the config reset asks before it clears every value, on /config and on the /play
 * start panel. The confirm group takes its name from this visible text. Presentation only; no
 * rule reads it.
 */
export function resetConfirmQuestion(): string {
  return 'Reset every value to the standard rules?'
}

/**
 * The question the /play New run button asks before it leaves a run in progress. The confirm
 * group takes its name from this visible text. Presentation only; no rule reads it.
 */
export function leaveRunQuestion(): string {
  return 'Leave this run?'
}

/**
 * The note under the leave-run question: leaving does not lose the run at once. The confirm
 * group takes its description from this visible text. Presentation only; no rule reads it.
 */
export function leaveRunNote(): string {
  return 'You can resume it from the start panel.'
}

/**
 * The heading over the run summary's base health chart: the base's health at the start of
 * each round. The chart's list takes its name from this visible text. Presentation only; no
 * rule reads it.
 */
export function baseCurveTitle(): string {
  return 'Base health at the start of each round'
}

/**
 * The heading over the engagement's target pick: a fired attack Skill waits for the enemy it
 * hits. The pick's region takes its name from this visible text. Presentation only; no rule
 * reads it.
 *
 * @rule 16.3 (the engagement)
 */
export function targetPickTitle(): string {
  return 'Choose a target'
}

/**
 * The seed field's hint on /play and /debug: a seed fixes the game, so a run can be replayed.
 * Presentation only; no rule reads it.
 */
export function seedHint(): string {
  return 'The same seed and the same choices give the same game.'
}

/**
 * What a bought card does to the deck, and the smallest deck: "A card you buy goes to your discard
 * pile and adds to your deck; no starter card leaves it." In replace-starter mode a starter card
 * from the deck or discard pile then leaves the game, while the player has more than
 * `deck.minimumSize` cards, as `returnableStarters` plays it.
 *
 * @rule 13.1, 18.1, core loop v2 (minimum deck), OPEN-QUESTIONS row 44
 */
export function boughtCardsText(config: GameConfig): string {
  const head = 'A card you buy goes to your discard pile'
  if (config.options.boughtCards === 'add')
    return `${head} and adds to your deck; no starter card leaves it.`
  return `${head}; then, if you have more than ${plural(config.deck.minimumSize, 'card', 'cards')}, you return a starter card from your deck or discard pile and it leaves the game.`
}

/**
 * The bought-card line for the home page: in the default add mode it ends at "A card you buy goes
 * to your discard pile and adds to your deck." and leaves the starter-card point to /config, so
 * the page never denies a removal it has not raised. Other modes give `boughtCardsText`.
 *
 * @rule 13.1, 18.1, OPEN-QUESTIONS row 44
 */
export function boughtCardsHomeText(config: GameConfig): string {
  if (config.options.boughtCards === 'add')
    return 'A card you buy goes to your discard pile and adds to your deck.'
  return boughtCardsText(config)
}

/**
 * How many player figures share a hex: "A hex holds at most 1 player figure, on the base too:
 * you cannot move into a hex where another figure stands, and a knocked-out player who finds no
 * free base hex stays out 1 more round." Above 1 it names the limit, as
 * `blockedByFigure` and `returnKnockedOut` play it.
 *
 * @rule 3.8, 4.6, 14.4, OPEN-QUESTIONS row 16
 */
export function figuresPerHexText(config: GameConfig): string {
  const limit = config.rulings.figuresPerHex
  const tail = 'and a knocked-out player who finds no free base hex stays out 1 more round.'
  if (limit === 1)
    return `A hex holds at most 1 player figure, on the base too: you cannot move into a hex where another figure stands, ${tail}`
  return `A hex holds at most ${limit} player figures, on the base too: you cannot move into a hex where ${limit} other figures stand, ${tail}`
}

/**
 * Where a player figure cannot step: "You cannot step onto a Lake or Mountain hex, a hex with an
 * enemy, or a hex where another player stands (on the base too). You can step onto a Barricade or
 * a Tower." Above 1 figure per hex it names the limit, as `legalMoves` plays it.
 *
 * @rule Spec v2 3.4, 3.8, 6.9, OPEN-QUESTIONS row 16
 */
export function moveBlockText(config: GameConfig): string {
  const limit = config.rulings.figuresPerHex
  const figures = limit === 1 ? 'another player stands' : `${limit} other players stand`
  return `You cannot step onto a Lake or Mountain hex, a hex with an enemy or a hex where ${figures} (on the base too). You can step onto a Barricade or a Tower.`
}

/**
 * What an enemy does when its path is blocked: "Enemies, player figures, Barricades, Towers,
 * Lake and Mountain hexes block an enemy. If every path to its target is blocked, the enemy moves
 * toward the next nearest target; if no path reaches any target, it does not move." With
 * `"wait"` it waits where it is, as `chooseRoute` and `pathNextTo` play it.
 *
 * @rule 9.7, OPEN-QUESTIONS rows 2, 39
 */
export function blockedPathText(config: GameConfig): string {
  const head =
    'Enemies, player figures, Barricades, Towers, Lake and Mountain hexes block an enemy. If every path to its target is blocked,'
  return config.rulings.blockedPathRule === 'wait'
    ? `${head} the enemy waits where it is.`
    : `${head} the enemy moves toward the next nearest target; if no path reaches any target, it does not move.`
}

/**
 * When a tile is revealed without a step: off (the default), "A tile is revealed only when a
 * player steps off the edge of the map."; with `clock.forcedRevealEvery` N, "At round end, if no
 * tile was revealed in the last N rounds and the tile deck is not empty, the top tile is placed
 * next to the map, in the free tile space nearest the base.", as `forcedRevealDue` and
 * `forcedReveal` play it.
 *
 * @rule 6.7, OPEN-QUESTIONS row 63
 */
export function forcedRevealText(config: GameConfig): string {
  const every = config.clock.forcedRevealEvery
  return every === null
    ? 'A tile is revealed only when a player steps off the edge of the map.'
    : `At round end, if no tile was revealed in the last ${plural(every, 'round', 'rounds')} and the tile deck is not empty, the top tile is placed next to the map, in the free tile space nearest the base.`
}

type Calendar = NonNullable<GameConfig['calendar']>
type CalendarSystem = Calendar['system']

/** Each Event Calendar system that can be in play, by its /config name. */
const CALENDAR_NAMES: Readonly<Record<Exclude<CalendarSystem, 'off'>, string>> = {
  'threat-dice': 'Threat dice',
  sundial: 'Sundial',
  notoriety: 'Notoriety ladder',
}

/** "every round", or "every 3 rounds". */
const every = (n: number, one: string, many: string) =>
  n === 1 ? `every ${one}` : `every ${n} ${many}`

/** "Calm, Raid and Boon": a list in player words. */
const listText = (items: readonly string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

/** One day of the Sundial ring, as the config stores it. */
type SundialDayRecord = Calendar['sundial']['days'][number]

/**
 * What sets a Sundial day apart from a plain day, in player words, or null for a plain day:
 * "no enemies, a Respite" for a calm day with a Respite, "1 extra elite" for a day with an
 * extra elite. A boon the day is named after is not repeated ("Harvest", not "Harvest (a
 * Harvest)").
 *
 * @rule 7.3 (Event Calendar experiment: Sundial)
 */
export function sundialDayGloss(day: SundialDayRecord): string | null {
  const parts: string[] = []
  if (day.grunts === 0 && day.elites === 0) parts.push('no enemies')
  if (day.extraElites > 0) parts.push(plural(day.extraElites, 'extra elite', 'extra elites'))
  const boon = day.boon === 'none' ? null : day.boon.charAt(0).toUpperCase() + day.boon.slice(1)
  if (boon && boon.toLowerCase() !== day.name.trim().toLowerCase()) parts.push(`a ${boon}`)
  return parts.length === 0 ? null : parts.join(', ')
}

/** A Sundial day by name, with its gloss when it has one: "Feast (a Respite)". */
export function sundialDayText(day: SundialDayRecord): string {
  const gloss = sundialDayGloss(day)
  return gloss ? `${day.name} (${gloss})` : day.name
}

/**
 * What a Respite boon gives, as `applyBoons` plays it.
 *
 * @rule 7.3 (Event Calendar experiment: boons)
 */
export function respiteText(calendar: Calendar): string {
  const { heal, repair } = calendar.respite
  return `A Respite gives each player who is not knocked out ${heal} health and the base ${repair} health, never above the maximum.`
}

/**
 * Each sentence of an Event Calendar system's line, keyed by the /config field it reads (the
 * field's path under `calendar`), in the order the line gives them, with the config's values.
 *
 * @rule 7.3 (Event Calendar experiment)
 */
function calendarParts(
  calendar: Calendar,
  system: Exclude<CalendarSystem, 'off'>,
): readonly (readonly [string, string])[] {
  if (system === 'sundial') {
    const { eraEvery, days } = calendar.sundial
    const names = listText(days.map(sundialDayText))
    return [
      [
        'sundial.days',
        `1 day each round, in a ring of ${plural(days.length, 'day', 'days')}: ${names}.`,
      ],
      [
        'sundial.eraEvery',
        `After ${every(eraEvery, 'round', 'rounds')}, each number of grunts or elites a day spawns rises by 1, unless it is 0.`,
      ],
    ]
  }
  if (system === 'threat-dice') {
    const { startDice, addDieEvery, faces } = calendar.threatDice
    const names = listText(faces.map((f) => f.charAt(0).toUpperCase() + f.slice(1)))
    return [
      ['threatDice.startDice', `${plural(startDice, 'die', 'dice')} in round 1.`],
      ['threatDice.addDieEvery', `1 more die ${every(addDieEvery, 'round', 'rounds')}.`],
      ['threatDice.faces', `The faces are ${names}.`],
    ]
  }
  const { rungEvery, rungsPerGrunt, eliteEveryRungs } = calendar.notoriety
  const elite = every(eliteEveryRungs, 'rung', 'rungs')
  return [
    [
      'notoriety.rungEvery',
      `Notoriety climbs 1 rung ${every(rungEvery, 'round', 'rounds')} and 1 rung at each new milestone, and each new rung gives a Respite.`,
    ],
    [
      'notoriety.rungsPerGrunt',
      `Each spawn node spawns 1 grunt and each elite spawn node 1 elite, plus 1 more for ${every(rungsPerGrunt, 'rung', 'rungs')}.`,
    ],
    [
      'notoriety.eliteEveryRungs',
      `${elite.charAt(0).toUpperCase() + elite.slice(1)}, 1 elite also comes to the spawn node or elite spawn node nearest the base.`,
    ],
  ]
}

/**
 * How an Event Calendar system sets the spawns at each Combat start, with the config's values,
 * as `sundialDay`, `threatDiceDay` and `notorietyDay` play it; a system that can give a Respite
 * adds what a Respite gives.
 *
 * @param system - the system to describe; the config's own system by default.
 * @rule 7.3 (Event Calendar experiment)
 */
export function calendarText(calendar: Calendar, system: CalendarSystem = calendar.system): string {
  if (system === 'off')
    return 'The Event Calendar is off: every spawn node and elite spawn node spawns at each Combat, as in the written rules.'
  const respite =
    system !== 'sundial' || calendar.sundial.days.some((d) => d.boon === 'respite')
      ? ` ${respiteText(calendar)}`
      : ''
  const parts = calendarParts(calendar, system).map(([, sentence]) => sentence)
  if (system === 'threat-dice') {
    const [start, add, faces] = parts as [string, string, string]
    const more = add.replace(/^1 more die /, '1 more ')
    return `Threat dice: ${start.slice(0, -1)}, and ${more} ${faces}${respite}`
  }
  return `${CALENDAR_NAMES[system]}: ${parts.join(' ')}${respite}`
}

/**
 * The /config line for an Event Calendar field: the chosen system's whole line for the system
 * field, what a Respite gives for the Respite fields, and for a system's own field only the
 * sentence about that field's value; a note follows when that system is not in play.
 *
 * @param key - the field's path under `calendar`: "system", "respite.heal",
 *   "threatDice.startDice", ...
 * @rule 7.3 (Event Calendar experiment)
 */
export function calendarFieldText(calendar: Calendar, key: string): string | null {
  const owner: Record<string, Exclude<CalendarSystem, 'off'>> = {
    sundial: 'sundial',
    threatDice: 'threat-dice',
    notoriety: 'notoriety',
  }
  if (key === 'system') return calendarText(calendar)
  const off =
    calendar.system === 'off'
      ? 'Not in play: the Event Calendar is off.'
      : `Not in play: the Event Calendar is set to ${CALENDAR_NAMES[calendar.system]}.`
  const [group = ''] = key.split('.')
  if (group === 'respite')
    return calendar.system === 'off' ? `${respiteText(calendar)} ${off}` : respiteText(calendar)
  const system = owner[group]
  if (!system) return null
  const sentence = calendarParts(calendar, system).find(([field]) => field === key)?.[1]
  if (!sentence) return null
  const line = `${CALENDAR_NAMES[system]}: ${sentence}`
  return calendar.system === system ? line : `${line} ${off}`
}

/** Design-document tags in player words: the documents are build history, not rules names. */
const CITATIONS: readonly (readonly [RegExp, string])[] = [
  [/Combat v3/g, 'engagements'],
  [/core loop v2/gi, 'core loop'],
]

/**
 * A rule tag as a player reads it: section numbers pass through, design-document names become
 * plain words ("Combat v3 (siege)" -> "engagements (siege)").
 *
 * @param rule - an engine log tag or a config field's rules section.
 * @rule 18.1
 */
export function ruleCitation(rule: string): string {
  return CITATIONS.reduce((text, [from, to]) => text.replace(from, to), rule)
}

/** A design-document tag with the comma or parentheses that join it to the rest of a rule tag. */
const DESIGN_TAG = /,?\s*\(?\b(?:Combat v3|core loop v2)\b\)?/gi

/** An open-questions citation in a config field's rules section: "(open questions 2, 39)". */
const QUESTION_REF = /\s*\(open questions? ([\d, ]+)\)/

/** A rule reading citation in a rules note, as `configRuleNote` writes it: "rule readings 63, 64". */
export const READING_REF = /(rule readings? [\d, ]*\d)/

/**
 * A /config field's rules note: the written-rules sections it reads, without design-document
 * tags, as "Rule 7.8." for one section and "Rules 4.10, Table 3." for more than one; a note
 * that opens on a table reads "Rules: Table 4." or "Rules: Table 6, section 11.5.", so a table
 * does not read as a rule named Table 4; a field with no section left is "Not in the written rules". A cited open question is
 * named as a rule reading only while /decisions lists it; a decided one is left out.
 *
 * @param rule - a config field's rules section ("7.8, Combat v3", "9.7 (open questions 2, 39)").
 * @param listed - the rule readings /decisions lists (the open rows).
 * @rule 18.1
 */
export function configRuleNote(rule: string, listed: ReadonlySet<number> = new Set()): string {
  const cited = QUESTION_REF.exec(rule)?.[1]?.split(',').map(Number) ?? []
  const readings = cited.filter((n) => listed.has(n))
  const ref =
    readings.length > 0
      ? ` (${readings.length === 1 ? 'rule reading' : 'rule readings'} ${readings.join(', ')})`
      : ''
  const sections = rule
    .replace(QUESTION_REF, '')
    .replace(DESIGN_TAG, '')
    .trim()
    .replace(/^,\s*/, '')
  if (sections.startsWith('Table')) {
    const cites = sections.split(/,\s*/).map((s) => (/^\d/.test(s) ? `section ${s}` : s))
    return `Rules: ${cites.join(', ')}${ref}.`
  }
  if (/^\d/.test(sections)) {
    return `${sections.includes(',') ? 'Rules' : 'Rule'} ${sections}${ref}.`
  }
  return `Not in the written rules${sections ? ` ${sections}` : ''}${ref}.`
}

/**
 * The Skill draft dialog's title. The engine keeps one Skill per draft (`keepSkill`);
 * `draft.keep` is not read yet (marked unused on /config), so the title does not read it.
 *
 * @rule 11.8
 */
export function draftTitle(): string {
  return 'Skill draft: keep a Skill'
}

/**
 * The draft dialog's line when every draft slot holds a Skill.
 *
 * @param kept - the name of the Skill just kept.
 * @rule 11.8, OPEN-QUESTIONS row 15
 */
export function draftFullText(config: GameConfig, kept: string, seat?: string): string {
  return `${seat ? `${seat}'s` : 'Your'} ${plural(config.player.draftSlots, 'draft slot is', 'draft slots are')} full: ${kept} replaces a Skill`
}

/**
 * The draft dialog's help line when a kept Skill must replace a drafted Skill. In co-op the
 * dialog passes the seat name, so the line names the player the dialog names.
 *
 * @rule 11.9
 */
export function replaceSkillText(seat?: string): string {
  return `The Skill ${seat ? `${seat} replaces` : 'you replace'} goes to the bottom of its supply.`
}

/**
 * The /config Draft Skill slots rule: what a draft does once every draft slot holds a Skill.
 * Only drafted Skills are replaced, never starter Skills; with 0 slots there is no draft.
 *
 * @rule 11.9, OPEN-QUESTIONS row 46
 */
export function draftSlotsText(config: GameConfig): string {
  const n = config.player.draftSlots
  if (n === 0) return 'With 0 draft slots, no player drafts a Skill.'
  const full = `With ${n === 1 ? 'the 1 draft slot' : `all ${n} draft slots`} full`
  return config.rulings.fullBoardDraft === 'skip'
    ? `${full}, a player has no Skill draft.`
    : `${full}, a newly kept Skill replaces one of your drafted Skills, which goes to the bottom of its supply.`
}

/**
 * Where the Skills a player does not keep go. The co-op draft dialog passes the seat name
 * ("Player 2"), so the line names the player the dialog names; every other reader speaks to "you".
 *
 * @rule 11.8 (designer 2026-10-09)
 */
export function draftPoolText(config: GameConfig, seat?: string): string {
  const who = seat ? `${seat} does` : 'you do'
  return config.draft.unpicked === 'pool'
    ? `The Skills ${who} not keep go to ${seat ? `${seat}'s` : 'your'} pool. Later drafts offer them again.`
    : `The Skills ${who} not keep go back to the supply.`
}

/**
 * The enemy miniature limit.
 *
 * @rule 2.2, 10.5, OPEN-QUESTIONS row 32
 */
export function miniatureLimitText(config: GameConfig): string {
  return `At most ${plural(config.miniatureLimit, 'enemy stands', 'enemies stand')} on the map. Past that, a new grunt or elite turns the grunt nearest the base into an elite instead.`
}

/** "Move, Gather and Build": a list joined with commas and a final "and". */
const andList = (items: readonly string[]) =>
  items.length > 1
    ? `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
    : (items[0] ?? '')

/**
 * What a Skill does when it fires, in one plain line: "2 damage to 1 enemy within 1 hex".
 * An "ignore a hit" lasts for the current engagement, or the current exchange under Exchanges.
 *
 * @param e - the Skill's effect from content.
 * @param model - the run's Combat model.
 * @rule Table 3, Table 9, Combat v3
 */
export function skillEffectText(e: SkillEffect, model: GameConfig['combat']['model']): string {
  switch (e.kind) {
    case 'damage':
      return `${e.amount} damage to ${e.target === 'one' ? '1 enemy' : 'each enemy'} within ${plural(e.range, 'hex', 'hexes')}`
    case 'guard':
      return `Gain ${e.amount} guard`
    case 'heal':
      return `Heal ${e.amount} health`
    case 'ignoreHit':
      return `Ignore ${plural(e.hits, 'enemy hit', 'enemy hits')} this ${model === 'exchange' ? 'exchange' : 'engagement'}`
  }
}

/** "Strike (Sword: 2 damage to 1 enemy within 1 hex)": a Skill's faces and effect. */
const skillLine = (s: Content['skills'][number], model: GameConfig['combat']['model']) => {
  const effect = skillEffectText(s.effect, model)
  return `${s.name} (${andList(s.faces)}: ${effect.charAt(0).toLowerCase()}${effect.slice(1)})`
}

/**
 * What one card's top half does in Prepare, in a short clause for the starter deck line:
 * "Move gives 2 movement (1 per step)", "Rest heals you 2 health". A Gather card says "on a
 * gathering node with no enemy on it" while `rulings.gatherNeedsNode` is on, and "on a hex with
 * no enemy on it" while it is off (6.9).
 *
 * @rule 6.2, 6.7, 6.9, 11.2, 11.4, 12.1, OPEN-QUESTIONS row 67
 */
const prepareClause = (
  name: string,
  top: Content['cards'][number]['top'],
  config: GameConfig,
): string => {
  switch (top.kind) {
    case 'move':
      return `${name} gives ${top.hexes} movement (1 per step)`
    case 'gather': {
      const where = config.rulings.gatherNeedsNode
        ? ' on a gathering node with no enemy on it'
        : ' on a hex with no enemy on it'
      return `${name} gathers ${plural(top.amount, 'material', 'materials')}${where}`
    }
    case 'build': {
      const what = top.level === 1 ? 'a Barricade or Tower' : `a defense up to level ${top.level}`
      const times = top.times > 1 ? `, ${top.times} times` : ''
      return `${name} builds ${what}${times} (or buys a base upgrade on the Base tile)`
    }
    case 'rest':
      return `${name} heals you ${top.amount} health`
    case 'engage':
      return `${name} starts an engagement`
  }
}

/**
 * What one Combat option of a card does, as a short verb phrase for the starter deck line:
 * "gives 2 movement", "starts an engagement", "repairs 2 health".
 *
 * @rule 7.7, 12.5, Combat v3
 */
const combatOptionClause = (o: CombatOption): string => {
  switch (o.kind) {
    case 'engage':
      return 'starts an engagement'
    case 'move':
      return `gives ${o.hexes} movement`
    case 'reroll':
      return o.dice === 'all' ? 'rerolls all your dice' : `rerolls ${plural(o.dice, 'die', 'dice')}`
    case 'heal':
      return `heals you ${o.amount} health`
    case 'repair':
      return `repairs ${o.amount} health`
  }
}

/**
 * The start line (`startText`) as a whole, and the dice and Skills sentences its /config fields
 * show on their own (`startFieldText`).
 *
 * @rule 4.7-4.10, 6.1, 6.2, 7.7, Table 2, Table 3
 */
function startParts(
  config: GameConfig,
  content: Pick<Content, 'cards' | 'skills'>,
): Readonly<{
  whole: string
  start: string
  dice: string
  skills: string
  deck: string
  prepare: string | null
  combat: string | null
}> {
  const { maxHealth, startingDice, starterSkills } = config.player
  const defs = starterSkills.flatMap((id) => content.skills.filter((s) => s.id === id))
  const skills = defs.map((s) => skillLine(s, config.combat.model))
  const guards = defs.filter((s) => s.effect.kind === 'guard').map((s) => s.name)
  const exchange = config.combat.model === 'exchange'
  const cardsGuard = exchange ? " and your cards' bottom halves" : ''
  const one = guards.length === 1 && !exchange
  const lost = exchange
    ? 'at the end of each exchange, after the enemy attack'
    : 'when the engagement ends'
  const guard =
    guards.length > 0
      ? ` The ${andList(guards)} ${guards.length === 1 ? 'Skill' : 'Skills'}${cardsGuard} ${one ? 'gives' : 'give'} you guard: points that take enemy damage before your health and are lost ${lost}.`
      : ''
  const preset = config.deck.presets.find((p) => p.id === config.deck.preset)
  const entries = preset?.cards ?? []
  const total = entries.reduce((sum, e) => sum + e.quantity, 0)
  const cards = andList(
    entries.map(
      (e) => `${e.quantity} ${content.cards.find((c) => c.id === e.card)?.name ?? e.card}`,
    ),
  )
  const hand = preset
    ? ` You draw ${preset.handSize} at a time, and the next ${preset.handSize} when your hand is empty.`
    : ''
  const tops = [
    ...new Map(
      entries.flatMap((e) => {
        const card = content.cards.find((c) => c.id === e.card)
        return card ? [[card.id, prepareClause(card.name, card.top, config)] as const] : []
      }),
    ).values(),
  ]
  const prepare = tops.length > 0 ? `${andList(tops)}.` : null
  const bottoms = exchange
    ? []
    : [
        ...new Map(
          entries.flatMap((e) => {
            const card = content.cards.find((c) => c.id === e.card)
            return card?.combat && card.combat.length > 0
              ? [
                  [
                    card.id,
                    `${card.name} ${card.combat.map(combatOptionClause).join(' or ')}`,
                  ] as const,
                ]
              : []
          }),
        ).values(),
      ]
  const combat = bottoms.length > 0 ? `${andList(bottoms)}.` : null
  const note: Partial<Record<string, string>> = {
    Star: 'Star (fits any Skill slot)',
    Blank: 'Blank (no effect)',
  }
  const faces = FaceSchema.options.map((f) => note[f] ?? f)
  const start = `You start on a free base hex of your choice, with ${maxHealth} health.`
  const deck =
    `Your deck holds ${plural(total, 'card', 'cards')}: ${cards}.${hand} ` +
    'Each card has two halves: the top half is for Prepare, the bottom half for Combat.'
  return {
    whole:
      `You start on a free base hex of your choice, with ${maxHealth} health, ${plural(startingDice, 'action die', 'action dice')} and ${plural(skills.length, 'Skill', 'Skills')} your dice can fire: ${andList(skills)}. ` +
      `An action die has ${faces.length} faces: ${andList(faces)}.${guard} ` +
      deck +
      (prepare ? ` In Prepare, ${prepare}` : '') +
      (combat ? ` In Combat, ${combat}` : ''),
    start,
    deck,
    prepare,
    combat,
    dice: `You start with ${plural(startingDice, 'action die', 'action dice')}. An action die has ${faces.length} faces: ${andList(faces)}.`,
    skills: `You start with ${plural(skills.length, 'Skill', 'Skills')} your dice can fire: ${andList(skills)}.${guard}`,
  }
}

/**
 * What each player starts a run with: a free base hex of their choice for their figure, health,
 * action dice, starter Skills, and the starter deck with its hand size, what each card half is
 * for and what each starter card does in Prepare and, under the engage model, in Combat.
 *
 * @rule 4.7-4.10, 6.1, 6.2, 7.7, Table 2, Table 3
 */
export function startText(config: GameConfig, content: Pick<Content, 'cards' | 'skills'>): string {
  return startParts(config, content).whole
}

/**
 * The start line split for the home page: where you start and your health, your dice, your
 * starter Skills and your deck as separate items, and what each starter card does in Prepare and
 * (under the engage model) in Combat as two more, which the page shows after the round steps
 * define those phases. `prepare` and `combat` are null when no starter card has that half.
 *
 * @rule 4.7-4.10, 6.1, 6.2, 7.7, Table 2, Table 3
 */
export function startHomeParts(
  config: GameConfig,
  content: Pick<Content, 'cards' | 'skills'>,
): Readonly<{
  start: string
  dice: string
  skills: string
  deck: string
  prepare: string | null
  combat: string | null
}> {
  const { start, dice, skills, deck, prepare, combat } = startParts(config, content)
  return { start, dice, skills, deck, prepare, combat }
}

/**
 * The /config line for a player-start field. The first field of the Each player section
 * (maximum health) and the deck preset get the whole `startText` line; the starting dice and
 * the starter Skills get only the sentences about their own value, so a screen reader does not
 * hear the start line once per field.
 *
 * @param path - "player.maxHealth", "player.startingDice", "player.starterSkills" or "deck.preset".
 * @rule 4.7-4.10, Table 3
 */
export function startFieldText(
  path: string,
  config: GameConfig,
  content: Pick<Content, 'cards' | 'skills'>,
): string | null {
  const parts = startParts(config, content)
  if (path === 'player.maxHealth' || path === 'deck.preset') return parts.whole
  if (path === 'player.startingDice') return parts.dice
  if (path === 'player.starterSkills') return parts.skills
  return null
}

/**
 * How a round turns over, and how players share one screen: a Prepare turn is one hand (or a
 * whole deck), a Combat turn is one hand (or one exchange under Exchanges).
 *
 * @rule 5.1, 5.3, 16.4, 16.8
 */
export function roundText(config: GameConfig): string {
  const round = 'Each round is Prepare, then Combat, and each phase goes once through your deck.'
  if (config.players.max === 1) return round
  const prepare =
    config.rulings.coopPrepareOrder === 'full-turn'
      ? 'each player plays a whole deck in turn'
      : 'you take turns one hand at a time'
  const combat =
    config.combat.model === 'exchange' ? 'one exchange at a time' : 'one hand at a time'
  const turns =
    prepare === `you take turns ${combat}`
      ? `in Prepare and in Combat you take turns ${combat}`
      : `in Prepare ${prepare}, and in Combat you take turns ${combat}`
  return `${round} When 2 or more play, you share one screen: ${turns}.`
}

/**
 * How many can play: "1 to 4 players".
 *
 * @rule 1
 */
export function playersText(config: GameConfig): string {
  const { min, max } = config.players
  return min === max ? plural(min, 'player', 'players') : `${min} to ${max} players`
}

type Milestones = GameConfig['milestones']

/**
 * Every milestone id the config sets, in the order the run summary lists them.
 *
 * @rule 17
 */
export function milestoneIds(m: Milestones): string[] {
  return [
    ...m.surviveRounds.map((n) => `survive-round-${n}`),
    'defeat-elite',
    `fire-${m.skillFired}`,
    'buy-upgrades',
    'reveal-tiles',
    'reach-level',
  ]
}

/**
 * A milestone in plain words, with its numbers from the config: "Reveal 7 tiles".
 *
 * @param id - the engine's milestone id, e.g. `survive-round-5` or `fire-arcane-rain`.
 * @rule 17
 */
export function milestoneLabel(
  id: string,
  m: Milestones,
  content: Pick<Content, 'skills'>,
): string {
  const round = /^survive-round-(\d+)$/.exec(id)
  if (round) return `Survive to round ${round[1]}`
  if (id.startsWith('fire-')) {
    const skill = id.slice('fire-'.length)
    return `Fire ${content.skills.find((s) => s.id === skill)?.name ?? skill}`
  }
  switch (id) {
    case 'defeat-elite':
      return 'Defeat an elite'
    case 'buy-upgrades':
      return `Buy ${plural(m.upgradesBought, 'base upgrade', 'base upgrades')}`
    case 'reveal-tiles':
      return `Reveal ${plural(m.tilesRevealed, 'tile', 'tiles')}`
    case 'reach-level':
      return `Reach level ${m.level}`
    default:
      return id
  }
}

/**
 * What a milestone is, with the count, 2 of a different kind from the config, and the ones
 * `milestoneOutOfReach` rules out, by name: "Along the way the run tracks 8 milestones, such as
 * Survive to round 5 and Defeat an elite. With these rules 3 are out of reach: Fire Arcane Rain
 * (a level 3 Skill, which needs Training III), Buy 3 base upgrades and Reveal 10 tiles. The run
 * summary lists each one, met or not." A Fire milestone carries its Skill's level and the
 * Training upgrade that opens it, since the page names that Skill nowhere else. The
 * out-of-reach sentence is dropped when every milestone is in reach.
 *
 * @rule 17, OPEN-QUESTIONS row 78
 */
export function milestoneText(
  config: GameConfig,
  content: Pick<Content, 'cards' | 'upgrades' | 'tiles' | 'skills'>,
): string {
  const m = config.milestones
  const ids = milestoneIds(m)
  const other = Math.max(1, m.surviveRounds.length)
  const shown = ids
    .filter((_, i) => i === 0 || i === other)
    .map((id) => milestoneLabel(id, m, content))
  const out = ids
    .filter((id) => milestoneOutOfReach(id, config, content) !== null)
    .map((id) => {
      const label = milestoneLabel(id, m, content)
      if (!id.startsWith('fire-')) return label
      const skill = content.skills.find((s) => s.id === id.slice('fire-'.length))
      if (!skill) return label
      const needs = content.upgrades.find(
        (u) => u.track === 'training' && u.opensLevel >= skill.level,
      )
      const what = `a level ${skill.level} Skill`
      return needs ? `${label} (${what}, which needs ${needs.name})` : `${label} (${what})`
    })
  const reach =
    out.length === 0
      ? ''
      : ` With these rules ${out.length} ${out.length === 1 ? 'is' : 'are'} out of reach: ${andList(out)}.`
  return `Along the way the run tracks ${plural(ids.length, 'milestone', 'milestones')}, such as ${shown.join(' and ')}.${reach} The run summary lists each one, met or not.`
}

/**
 * The base upgrades a run can buy: every one with `rulings.buildLevels: "any"`, else only the
 * tiers no higher than the highest Build card level in the content (Build I buys tier I).
 *
 * @rule Spec v2 11.4, 12.1 (ruling 25), 17, OPEN-QUESTIONS row 78
 */
export function upgradesReachable(
  config: GameConfig,
  content: Pick<Content, 'cards' | 'upgrades'>,
): Content['upgrades'] {
  if (config.rulings.buildLevels === 'any') return content.upgrades
  const top = Math.max(0, ...content.cards.map((c) => (c.top.kind === 'build' ? c.top.level : 0)))
  return content.upgrades.filter((u) => u.tier <= top)
}

/**
 * Which base upgrades the Build cards can buy, when some are out of reach: "Build cards can buy
 * only Shop I and Training I", or "Build cards can buy nothing". Null when every upgrade is in
 * reach. The /play base panel shows it; the "Buy N base upgrades" milestone uses the same words.
 *
 * @rule Spec v2 11.4, 12.1 (ruling 25), 17, OPEN-QUESTIONS row 78
 */
export function upgradesReachNote(
  config: GameConfig,
  content: Pick<Content, 'cards' | 'upgrades'>,
): string | null {
  const names = upgradesReachable(config, content).map((u) => u.name)
  if (names.length === content.upgrades.length) return null
  const list = names.length === 0 ? 'nothing' : `only ${names.join(' and ')}`
  return `Build cards can buy ${list}`
}

/** The Roman numeral of a Build level (Build I, Build II, Build III). */
const BUILD_NUMERALS: Readonly<Record<number, string>> = { 1: 'I', 2: 'II', 3: 'III' }

/**
 * Which defenses a Build card reaches, under Levelled: every defense of level 1 (the content's
 * Barricade and Tower) is in reach of any Build card, so the line says so rather than implying
 * defense tiers that do not exist; a higher-level defense names the Build it needs.
 *
 * @rule Spec v2 12.1 (ruling 25)
 */
function defensesReachNote(content: Pick<Content, 'defenses'>): string {
  const tiered = content.defenses.filter((d) => d.level > 1)
  const open = content.defenses.filter((d) => d.level <= 1).map((d) => d.name)
  const parts: string[] = []
  if (open.length > 0)
    parts.push(
      tiered.length === 0
        ? `Defenses have no tiers: any Build card builds a ${open.join(' or ')}`
        : `Any Build card builds a ${open.join(' or ')}`,
    )
  for (const d of tiered)
    parts.push(`a ${d.name} needs Build ${BUILD_NUMERALS[d.level] ?? d.level} or higher`)
  return parts.join('; ')
}

/**
 * What a Build card's level reaches, for the /config Build levels field. Levelled (the default):
 * a Build card buys a base upgrade only up to its Build level (the numeral after Build on the
 * card in play; the starter Build card is Build I), then which defenses it builds (critique pass
 * 63: no defense has a tier today). Any tier: every Build buys the next tier and any defense.
 *
 * @rule Spec v2 11.4, 12.1 (ruling 25)
 */
export function buildLevelsText(
  config: GameConfig,
  content: Pick<Content, 'cards' | 'upgrades' | 'defenses'>,
): string {
  if (config.rulings.buildLevels === 'any')
    return 'A Build card buys the next tier of an upgrade track and builds any defense, whatever its level.'
  const note = upgradesReachNote(config, content)
  const head =
    'A Build card buys a base upgrade only up to its Build level, the numeral after Build on the card in play (not the card level). The starter Build card is Build I. Build I buys tier I.'
  const defenses = defensesReachNote(content)
  return [head, note && `${note}.`, defenses && `${defenses}.`].filter(Boolean).join(' ')
}

/**
 * Where a defense may stand, for the /config Defenses on gathering nodes field. Ticked (the
 * default): "A defense is built on your hex or a hex next to it, one per hex. It may stand on a
 * gathering node hex, and the node still works for Gather." Not ticked: the second sentence reads
 * "It may not stand on a gathering node hex.", as `canBuildOn` plays it.
 *
 * @rule 12.1, 12.2, OPEN-QUESTIONS row 14
 */
export function buildOnNodeText(config: GameConfig): string {
  const node = config.rulings.buildOnNode
    ? 'It may stand on a gathering node hex, and the node still works for Gather.'
    : 'It may not stand on a gathering node hex.'
  return `A defense is built on your hex or a hex next to it, one per hex. ${node}`
}

/**
 * Which supply levels the reachable upgrades open, for the end of the /config Supplies line when
 * some upgrades are out of reach (critique pass 80): "so only the level 1 supplies open" by
 * default, "so only the supplies up to level 2 open", "so no supply opens", or one clause per
 * track when the Shop and the Training Ground stop at different levels. Reads each reachable
 * upgrade's `opensLevel`, as `openLevel` plays it.
 *
 * @rule 11.4, 11.8, Table 6, OPEN-QUESTIONS row 78
 */
function suppliesOpenClause(
  config: GameConfig,
  content: Pick<Content, 'cards' | 'upgrades'>,
): string {
  const reachable = upgradesReachable(config, content)
  const top = (track: 'shop' | 'training') =>
    reachable.filter((u) => u.track === track).reduce((max, u) => Math.max(max, u.opensLevel), 0)
  const shop = top('shop')
  const training = top('training')
  const upTo = (level: number) =>
    level === 1 ? 'only the level 1 supplies' : `only the supplies up to level ${level}`
  if (shop === training) return shop === 0 ? 'so no supply opens' : `so ${upTo(shop)} open`
  const track = (name: string, level: number) =>
    level === 0
      ? `the ${name} opens no supply`
      : `the ${name} opens ${level === 1 ? 'only its level 1 supply' : `only its supplies up to level ${level}`}`
  return `so ${track('Shop', shop)} and ${track('Training Ground', training)}`
}

/**
 * Where the Shop offers and the Training Ground draft come from, for the /config Copies of each
 * card and Copies of each Skill fields. Default: "The Shop offers cards from 3 supplies, one for
 * each level from 1 to 3, with 2 copies of each card (28 cards in all), and the Training Ground
 * draft offers Skills from 3 supplies, one for each level, with 1 copy of each Skill (14 Skills in
 * all). Each draws from the highest level opened, or from a lower level when that one runs out.
 * Build cards can buy only Shop I and Training I, so only the level 1 supplies open.", as
 * `buildSupplies` and `drawLevel` play it. The last sentence is `upgradesReachNote` (critique
 * pass 79) and `suppliesOpenClause` (critique pass 80: levels 2 and 3 never open while the higher
 * tiers are out of reach), dropped when every upgrade is in reach.
 *
 * @rule 2.2, 11.4, 11.5, 11.8, Table 8, Table 9, OPEN-QUESTIONS rows 18, 78
 */
export function suppliesText(
  config: GameConfig,
  content: Pick<Content, 'cards' | 'skills' | 'upgrades'>,
): string {
  const inSupply = (items: readonly { level: number }[]) =>
    items.filter((x) => x.level >= 1 && x.level <= 3)
  const levels = (items: readonly { level: number }[]) =>
    new Set(inSupply(items).map((x) => x.level)).size
  const cards = config.supplies.copiesPerCard
  const skills = config.supplies.copiesPerSkill
  const note = upgradesReachNote(config, content)
  const reach = note ? ` ${note}, ${suppliesOpenClause(config, content)}.` : ''
  return `The Shop offers cards from ${plural(levels(content.cards), 'supply', 'supplies')}, one for each level from 1 to 3, with ${plural(cards, 'copy', 'copies')} of each card (${plural(cards * inSupply(content.cards).length, 'card', 'cards')} in all), and the Training Ground draft offers Skills from ${plural(levels(content.skills), 'supply', 'supplies')}, one for each level, with ${plural(skills, 'copy', 'copies')} of each Skill (${plural(skills * inSupply(content.skills).length, 'Skill', 'Skills')} in all). Each draws from the highest level opened, or from a lower level when that one runs out.${reach}`
}

/**
 * Why a milestone cannot be met under this config and content, or null when it can be:
 * "out of reach: Build cards can buy only Shop I and Training I", or "out of reach: the tile
 * deck holds 8 tiles" (the Base tile starts on the map and is never revealed), or "out of
 * reach: the level stops at 4" (a maximum level below the milestone's), or "out of reach: a level 3
 * Skill needs Training III, and Build cards can buy only Training I" (Skills are drafted from the
 * open Training level; starter Skills are always held).
 *
 * @rule 11.4, 11.8, 17, 18.1, OPEN-QUESTIONS rows 4, 78
 */
export function milestoneOutOfReach(
  id: string,
  config: GameConfig,
  content: Pick<Content, 'cards' | 'upgrades' | 'tiles' | 'skills'>,
): string | null {
  if (id.startsWith('fire-')) {
    const skillId = id.slice('fire-'.length)
    const skill = content.skills.find((s) => s.id === skillId)
    if (!skill || config.player.starterSkills.includes(skillId)) return null
    const training = upgradesReachable(config, content).filter((u) => u.track === 'training')
    if (training.some((u) => u.opensLevel >= skill.level)) return null
    const needs = content.upgrades.find(
      (u) => u.track === 'training' && u.opensLevel >= skill.level,
    )
    const names = training.map((u) => u.name)
    const list = names.length === 0 ? 'no Training upgrade' : `only ${names.join(' and ')}`
    const what = `a level ${skill.level} Skill`
    return needs
      ? `out of reach: ${what} needs ${needs.name}, and Build cards can buy ${list}`
      : `out of reach: no Training upgrade opens ${what}`
  }
  if (id === 'reveal-tiles') {
    const deck = content.tiles.filter((t) => t.kind !== 'base').length
    if (deck >= config.milestones.tilesRevealed) return null
    return `out of reach: the tile deck holds ${deck} ${deck === 1 ? 'tile' : 'tiles'}`
  }
  if (id === 'reach-level') {
    const max = config.options.maxLevel
    if (max === null || max >= config.milestones.level) return null
    return `out of reach: the level stops at ${max}`
  }
  if (id !== 'buy-upgrades') return null
  const names = upgradesReachable(config, content).map((u) => u.name)
  if (names.length >= config.milestones.upgradesBought) return null
  const list = names.length === 0 ? 'nothing' : `only ${names.join(' and ')}`
  return `out of reach: Build cards can buy ${list}`
}

/**
 * The base's starting health, which tracks are the base upgrades (each tier-1 name without its
 * numeral, "Shop" and "Training", so buying Shop I reads as a base upgrade too) and what each
 * one adds, then which of them Build cards can buy (`upgradesReachNote`, dropped when every
 * upgrade is in reach): the /config Base fields' line, and the end of the Defenses line on /.
 *
 * @rule 8.2, 11.3, 11.4, OPEN-QUESTIONS row 78
 */
export function baseText(config: GameConfig, content: Pick<Content, 'cards' | 'upgrades'>): string {
  const { startingHealth, healthPerUpgrade } = config.base
  const tracks = content.upgrades
    .filter((u) => u.tier === 1)
    .map((u) => u.name.replace(/\s+[IVX]+$/, ''))
  const gain = `adds ${healthPerUpgrade} to the base's maximum health and to its health.`
  const upgrades =
    tracks.length === 0
      ? `Each base upgrade ${gain}`
      : `The base upgrades are the ${tracks.join(' and ')} tiers. Each ${gain}`
  const note = upgradesReachNote(config, content)
  const reach = note ? ` ${note}.` : ''
  return `The base starts with ${startingHealth} health. ${upgrades}${reach}`
}

/**
 * The /config line for a Base field. The first field (starting health) gets the whole `baseText`
 * line; health per upgrade gets only the sentence about its own value.
 *
 * @param key - the field's key under `base`: "startingHealth" or "healthPerUpgrade".
 * @rule 11.1, 11.3
 */
export function baseFieldText(
  key: string,
  config: GameConfig,
  content: Pick<Content, 'cards' | 'upgrades'>,
): string | null {
  if (key === 'startingHealth') return baseText(config, content)
  if (key === 'healthPerUpgrade')
    return `Each base upgrade adds ${config.base.healthPerUpgrade} to the base's maximum health and to its health.`
  return null
}

/**
 * The /config line for a Spawn pressure field. The first field (the spawn ramp) gets the whole
 * `spawnText` line; each other field gets only the sentence about its own value.
 *
 * @param key - the field's key under `spawn`: "rampEvery", "newTileDelay", "perSeat", "nodeRange".
 * @rule 6.7, 7.3, OPEN-QUESTIONS rows 64, 66, 68, 70
 */
export function spawnFieldText(key: string, config: GameConfig): string | null {
  const s = config.spawn
  if (key === 'rampEvery') return spawnText(config)
  if (key === 'newTileDelay')
    return s.newTileDelay > 0
      ? `The spawn nodes and elite spawn nodes of a new tile spawn from ${plural(s.newTileDelay, 'round', 'rounds')} after the tile is revealed.`
      : 'The spawn nodes and elite spawn nodes of a new tile spawn from the first Combat after the tile is revealed.'
  if (key === 'perSeat')
    return s.perSeat
      ? 'Each spawn node and elite spawn node spawns 1 enemy for each 2 players, rounded up.'
      : 'Each spawn node and elite spawn node spawns 1 enemy, for any number of players.'
  if (key === 'nodeRange')
    return s.nodeRange === null
      ? 'Each spawn node and elite spawn node spawns at each Combat, however far the players are.'
      : `A spawn node or elite spawn node spawns only if a player figure, a Barricade, a Tower or any hex of the Base tile is within ${plural(s.nodeRange, 'hex', 'hexes')}.`
  return null
}

/**
 * The /config line for an Enemy die field. The first field (the faces) gets the whole die line
 * and when the dice hit; the Hit and Special damage get only the sentence about their own value,
 * and the defeated enemies' dice field gets when the dice hit (`enemyHitText`).
 *
 * @param key - the field's key under `combat.engage`: "enemyDie", "hitDamage", ...
 * @rule Spec v2 Table 4, 7.8 steps 7-8
 */
export function enemyDieFieldText(key: string, config: GameConfig): string | null {
  const { hitDamage, specialDamage } = config.combat.engage
  if (key === 'enemyDie') return `${enemyDieText(config)} ${enemyHitText(config)}`
  if (key === 'hitDamage') return `A Hit face deals ${hitDamage} damage.`
  if (key === 'specialDamage') return `A Special face deals ${specialDamage} damage.`
  if (key === 'defeatedDice') return enemyHitText(config)
  return null
}

/**
 * The rule phrase a /config field sets, with the draft's values, or null when no phrase reads
 * that field.
 *
 * @param path - the dotted config path, e.g. `knockout.returnHealthDivisor`.
 * @rule 18.1
 */
export function ruleLineFor(
  path: string,
  config: GameConfig,
  content: Pick<Content, 'skills' | 'enemies' | 'cards' | 'upgrades' | 'tiles' | 'defenses'>,
): string | null {
  const [group, key] = path.split('.')
  if (path === 'miniatureLimit') return miniatureLimitText(config)
  if (
    path === 'player.maxHealth' ||
    path === 'player.startingDice' ||
    path === 'player.starterSkills' ||
    path === 'deck.preset'
  )
    return startFieldText(path, config, content)
  if (group === 'base') return baseFieldText(key ?? '', config, content)
  if (path === 'tiles.revealMoveCost') return revealText(config)
  if (group === 'spawn') return spawnFieldText(key ?? '', config)
  if (group === 'calendar')
    return config.calendar
      ? calendarFieldText(config.calendar, path.slice('calendar.'.length))
      : null
  if (group === 'experience') return levelFieldText(key ?? '', config, content)
  if (path === 'options.maxLevel') return levelText(config, content)
  if (group === 'knockout') return knockoutFieldText(key ?? '', config)
  if (path === 'gather.offNodeAmount' || path === 'rulings.gatherNeedsNode')
    return materialsText(config, content)
  if (path === 'player.draftSlots' || path === 'rulings.fullBoardDraft')
    return draftSlotsText(config)
  if (path === 'draft.everyNRounds') return trainingText(config, content)
  if (path === 'draft.reveal') {
    const note = upgradesReachNote(config, content)
    return `${trainingText(config, content)}${note ? ` ${note}.` : ''}`
  }
  if (path === 'shop.offers' || path === 'rulings.shopTiming') return shopText(config, content)
  if (path === 'rulings.coopPrepareOrder') return roundText(config)
  if (path === 'draft.unpicked') return draftPoolText(config)
  if (path === 'combat.model')
    return `${combatText(config, config.combat.model, content)} ${siegeText(content)}`
  if (path.startsWith('combat.engage.'))
    return enemyDieFieldText(path.slice('combat.engage.'.length), config)
  if (path === 'rulings.mandatoryPlays') return combatEndText(config)
  if (path === 'rulings.targetTieBreak' || path === 'rulings.playerPullDistance')
    return targetOrderText(config)
  if (path === 'combat.maxRolls') return rollsText(config)
  if (path === 'deck.minimumSize' || path === 'options.boughtCards') return boughtCardsText(config)
  if (path === 'combat.moveCostNextToEnemy') return moveCostText(config, content)
  if (path === 'rulings.figuresPerHex') return figuresPerHexText(config)
  if (path === 'rulings.blockedPathRule') return blockedPathText(config)
  if (path === 'clock.forcedRevealEvery') return forcedRevealText(config)
  if (path === 'rulings.buildLevels') return buildLevelsText(config, content)
  if (path === 'rulings.buildOnNode') return buildOnNodeText(config)
  if (group === 'supplies') return suppliesText(config, content)
  if (path === 'combat.enemyMoveHexes') return `${enemyMoveText(config)} ${targetOrderText(config)}`
  if (path === 'players.min') {
    const { min, max } = config.players
    return `A new run ${min === max ? 'has' : 'can have'} ${playersText(config)}.`
  }
  if (group === 'milestones') {
    const m = config.milestones
    const ids: Record<string, string[]> = {
      surviveRounds: m.surviveRounds.map((n) => `survive-round-${n}`),
      upgradesBought: ['buy-upgrades'],
      tilesRevealed: ['reveal-tiles'],
      level: ['reach-level'],
      skillFired: [`fire-${m.skillFired}`],
    }
    const labels = (ids[key ?? ''] ?? []).map((id) => {
      const out = milestoneOutOfReach(id, config, content)
      return out ? `${milestoneLabel(id, m, content)} (${out})` : milestoneLabel(id, m, content)
    })
    return labels.length > 0 ? `${listText(labels)}.` : null
  }
  return null
}
