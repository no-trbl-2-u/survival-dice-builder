import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { defaultConfigMeta } from './configMeta.ts'
import { defaultContent } from './content.ts'
import { defaultProposals } from './proposals.ts'
import {
  cardStepText,
  combatEndText,
  combatOpenText,
  combatText,
  defenseText,
  enemyDieText,
  enemyHealthText,
  enemyMoveText,
  rollsText,
  moveCostText,
  enemyHitText,
  draftFullText,
  draftSlotsText,
  draftPoolText,
  draftTitle,
  gatherText,
  knockoutText,
  levelText,
  materialsText,
  milestoneIds,
  milestoneLabel,
  milestoneOutOfReach,
  milestoneText,
  miniatureLimitText,
  playersText,
  returnStarterText,
  returnStarterTitle,
  playSettingsTitle,
  seedHint,
  resetConfirmQuestion,
  leaveRunQuestion,
  leaveRunNote,
  baseCurveTitle,
  targetPickTitle,
  boughtCardsText,
  boughtCardsHomeText,
  figuresPerHexText,
  moveBlockText,
  blockedPathText,
  forcedRevealText,
  buildLevelsText,
  baseText,
  buildOnNodeText,
  calendarText,
  sundialDayGloss,
  sundialDayText,
  respiteText,
  suppliesText,
  repairText,
  revealText,
  tileSitesText,
  roundText,
  configRuleNote,
  ruleCitation,
  replaceSkillText,
  ruleLineFor,
  shopText,
  cardPriceText,
  siegeText,
  siteText,
  skillEffectText,
  spawnText,
  startHomeParts,
  startText,
  targetOrderText,
  targetText,
  nextDraftText,
  trainingClosedText,
  trainingText,
  upgradesReachable,
  upgradesReachNote,
} from './ruleText.ts'
import type { GameConfig } from './schemas/config.ts'
import type { Content } from './load.ts'

const base = defaultContent.config
const m = base.milestones
const With = (patch: (c: GameConfig) => GameConfig) => patch(structuredClone(base))

describe('rule text from config', () => {
  it('levels: the experience steps and the new die follow config (Spec v2 8.1-8.5)', () => {
    expect(levelText(base, defaultContent)).toBe(
      'The players share one level. Each defeated enemy gives experience to all players (a grunt 1, an elite 4). Level 2 needs 3 experience, level 3 needs 6 more, level 4 needs 9 more and each next step grows by 3. At each new level, every player gets 1 more action die.',
    )
    const flat = With((c) => ({ ...c, experience: { ...c.experience, stepIncrease: 0 } }))
    const bonus = With((c) => ({ ...c, experience: { ...c.experience, eliteBonus: 2 } }))
    expect(levelText(bonus, defaultContent)).toMatch(/\(a grunt 1, an elite 6\)/)
    expect(levelText(flat, defaultContent)).toMatch(
      /Level 2 needs 3 experience, and each next level needs 3 more\./,
    )
    const elite = With((c) => ({
      ...c,
      experience: { ...c.experience, levelPerEliteSpawn: true },
      options: { ...c.options, maxLevel: 4 },
    }))
    expect(levelText(elite, defaultContent)).toBe(
      'The players share one level. The level rises by 1 each time an elite spawns. At each new level, every player gets 1 more action die. The level stops at 4.',
    )
  })

  it('shop: the opening upgrade, offers and timing follow content and config (6.8, Table 6)', () => {
    expect(shopText(base, defaultContent)).toBe(
      'Stand on the Base tile and buy Shop I (play a Build card and pay 4 materials) to open the Shop with 3 card offers. A card costs 3 currency, which you get for each enemy you defeat (a grunt 1, an elite 4). Buy at any time you stand on the Base tile.',
    )
    const any = With((c) => ({ ...c, rulings: { ...c.rulings, buildLevels: 'any' } }))
    expect(cardPriceText(any, defaultContent)).toBe(
      'A card costs 3 currency (5 once Shop II opens, 8 once Shop III opens)',
    )
    const mixed = {
      ...defaultContent,
      cards: defaultContent.cards.map((c, i) => (c.level === 1 && i % 2 ? { ...c, cost: 4 } : c)),
    }
    expect(cardPriceText(base, mixed)).toBeNull()
    expect(shopText(base, mixed)).toMatch(/3 card offers\. Pay for cards with currency, which/)
    const prepare = With((c) => ({ ...c, rulings: { ...c.rulings, shopTiming: 'prepare-only' } }))
    expect(shopText(prepare, defaultContent)).toMatch(/in the Prepare phase\.$/)
    const rich = {
      ...defaultContent,
      enemies: {
        ...defaultContent.enemies,
        enemies: defaultContent.enemies.enemies.map((e) => ({ ...e, currency: e.currency + 1 })),
      },
    }
    expect(shopText(base, rich)).toMatch(/\(a grunt 2, an elite 5\)/)
    expect(ruleLineFor('shop.offers', base, defaultContent)).toBe(shopText(base, defaultContent))
    expect(ruleLineFor('rulings.shopTiming', prepare, defaultContent)).toMatch(
      /in the Prepare phase\.$/,
    )
  })

  it('training: the draft round, the Skills shown and where the rest go follow config (10.8, 11.6, 11.7)', () => {
    expect(trainingText(base, defaultContent)).toBe(
      'Stand on the Base tile and buy Training I (play a Build card and pay 3 materials) to open the Training Ground: at the end of rounds 2, 4, 6 and so on, you look at 2 new Skills plus your pool and keep 1. The Skill you keep goes in one of your 6 draft slots, beside your 4 starter Skills. With all 6 full, it replaces one of your drafted Skills. You choose which. The replaced Skill goes to the bottom of its supply, not to your pool. A starter Skill is never replaced. The Skills you do not keep go to your pool. Later drafts offer them again.',
    )
    const skip = With((c) => ({ ...c, rulings: { ...c.rulings, fullBoardDraft: 'skip' } }))
    expect(trainingText(skip, defaultContent)).toMatch(
      /With all 6 full, you have no Skill draft\. /,
    )
    const one = With((c) => ({ ...c, player: { ...c.player, draftSlots: 1 } }))
    expect(trainingText(one, defaultContent)).toMatch(
      /goes in your 1 draft slot, beside your 4 starter Skills\. With that slot full,/,
    )
    const none = With((c) => ({ ...c, player: { ...c.player, draftSlots: 0 } }))
    expect(trainingText(none, defaultContent)).toMatch(
      /keep 1\. With 0 draft slots, no player drafts a Skill\. The Skills/,
    )
    const supply = With((c) => ({ ...c, draft: { ...c.draft, unpicked: 'supply' } }))
    expect(trainingText(supply, defaultContent)).toMatch(
      /you look at 2 Skills and keep 1\. .* The Skills you do not keep go back to the supply\.$/,
    )
    expect(trainingText(supply, defaultContent)).toMatch(
      /You choose which. The replaced Skill goes to the bottom of its supply\. A starter Skill/,
    )
    const often = With((c) => ({ ...c, draft: { ...c.draft, everyNRounds: 1, reveal: 3 } }))
    expect(trainingText(often, defaultContent)).toMatch(
      /at the end of every round, you look at 3 new Skills plus your pool/,
    )
    const rarely = With((c) => ({ ...c, draft: { ...c.draft, everyNRounds: 3 } }))
    expect(trainingText(rarely, defaultContent)).toMatch(/at the end of rounds 3, 6, 9 and so on,/)
    expect(ruleLineFor('draft.everyNRounds', base, defaultContent)).toBe(
      trainingText(base, defaultContent),
    )
    expect(ruleLineFor('draft.everyNRounds', rarely, defaultContent)).toMatch(
      /at the end of rounds 3, 6, 9 and so on,/,
    )
    expect(ruleLineFor('draft.reveal', often, defaultContent)).toBe(
      `${trainingText(often, defaultContent)} Build cards can buy only Shop I and Training I.`,
    )
    const anyTier = With((c) => ({ ...c, rulings: { ...c.rulings, buildLevels: 'any' as const } }))
    expect(ruleLineFor('draft.reveal', anyTier, defaultContent)).toBe(
      trainingText(anyTier, defaultContent),
    )
    expect(ruleLineFor('base.startingHealth', anyTier, defaultContent)).toMatch(/to its health\.$/)
  })

  it('training closed: names the opening upgrade and the draft rounds from config (10.8, 11.6)', () => {
    expect(trainingClosedText(base, defaultContent)).toBe(
      'The Training Ground opens when you buy the Training I upgrade. Then, at the end of rounds 2, 4, 6 and so on, you look at 2 new Skills plus your pool and keep 1. The Skills you do not keep go to your pool. Later drafts offer them again.',
    )
    const rarely = With((c) => ({ ...c, draft: { ...c.draft, everyNRounds: 3 } }))
    expect(trainingClosedText(rarely, defaultContent)).toMatch(
      /Then, at the end of rounds 3, 6, 9 and so on,/,
    )
    const supply = With((c) => ({ ...c, draft: { ...c.draft, unpicked: 'supply' as const } }))
    expect(trainingClosedText(supply, defaultContent)).toMatch(
      /you look at 2 Skills and keep 1\. The Skills you do not keep go back to the supply\.$/,
    )
  })

  it('next draft: names the round whose end holds the next Skill draft (10.8, 11.6)', () => {
    expect(nextDraftText(base, 1, false)).toBe('Next Skill draft: at the end of round 2.')
    expect(nextDraftText(base, 2, false)).toBe(
      'Next Skill draft: at the end of this round (round 2).',
    )
    expect(nextDraftText(base, 2, true)).toBe('Next Skill draft: at the end of round 4.')
    expect(nextDraftText(base, 3, false)).toBe('Next Skill draft: at the end of round 4.')
    const rarely = With((c) => ({ ...c, draft: { ...c.draft, everyNRounds: 3 } }))
    expect(nextDraftText(rarely, 4, false)).toBe('Next Skill draft: at the end of round 6.')
    expect(nextDraftText(rarely, 6, true)).toBe('Next Skill draft: at the end of round 9.')
    const often = With((c) => ({ ...c, draft: { ...c.draft, everyNRounds: 1 } }))
    expect(nextDraftText(often, 5, false)).toBe(
      'Next Skill draft: at the end of this round (round 5).',
    )
    expect(nextDraftText(often, 5, true)).toBe('Next Skill draft: at the end of round 6.')
  })

  it('knockout: the return share and the losses follow config (Spec v2 14.2, 14.4)', () => {
    expect(knockoutText(base)).toBe(
      'A player at 0 health is knocked out and comes back at the start of the next round on a free base hex of their choice, with half of their maximum health, rounded up. If no base hex is free, they stay out 1 more round. They lose all their materials and currency.',
    )
    const kept = With((c) => ({
      ...c,
      knockout: { returnHealthDivisor: 3, loseMaterials: false, loseCurrency: false },
    }))
    expect(knockoutText(kept)).toBe(
      'A player at 0 health is knocked out and comes back at the start of the next round on a free base hex of their choice, with one third of their maximum health, rounded up. If no base hex is free, they stay out 1 more round.',
    )
  })

  it('start: the Prepare line reads each deck card once, from its top half (6.7, 11.4)', () => {
    const card = (id: string, name: string, top: Content['cards'][number]['top']) => ({
      ...defaultContent.cards[0]!,
      id,
      name,
      top,
    })
    const content = {
      skills: defaultContent.skills,
      cards: [
        card('a', 'Fort', { kind: 'build', level: 2, costReduction: 0, times: 2 }),
        card('b', 'Charge', { kind: 'engage' }),
        card('c', 'Run', { kind: 'move', hexes: 1, ignoreEnemyCost: true }),
        card('d', 'Dig', { kind: 'gather', amount: 1 }),
      ],
    }
    const deck = With((c) => ({
      ...c,
      deck: {
        ...c.deck,
        preset: 'test',
        presets: [
          {
            id: 'test',
            handSize: 3,
            cards: [
              { card: 'a', quantity: 1 },
              { card: 'b', quantity: 2 },
              { card: 'c', quantity: 1 },
              { card: 'a', quantity: 1 },
              { card: 'd', quantity: 1 },
            ],
          },
        ],
      },
    }))
    expect(startText(deck, content)).toMatch(
      /In Prepare, Fort builds a defense up to level 2, 2 times \(or buys a base upgrade on the Base tile\), Charge starts an engagement, Run gives 1 movement \(1 per step\) and Dig gathers 1 material on a gathering node with no enemy on it\. In Combat,/,
    )
  })

  it('start: health, dice, starter Skills, deck and hand size follow config (4.7-4.10, 6.1)', () => {
    expect(startText(base, defaultContent)).toBe(
      'You start on a free base hex of your choice, with 15 health, 1 action die and 4 Skills your dice can fire: ' +
        'Strike (Sword: 2 damage to 1 enemy within 1 hex), Shot (Bow: 1 damage to 1 enemy within 2 hexes), Mend (Wand: heal 1 health) and Guard (Shield: gain 2 guard). ' +
        'An action die has 6 faces: Sword, Wand, Bow, Shield, Star (fits any Skill slot) and Blank (no effect). ' +
        'The Guard Skill gives you guard: points that take enemy damage before your health and are lost when the engagement ends. ' +
        'Your deck holds 10 cards: 4 Move, 4 Gather, 1 Build and 1 Rest. You draw 5 at a time, and the next 5 when your hand is empty. ' +
        'Each card has two halves: the top half is for Prepare, the bottom half for Combat. ' +
        'In Prepare, Move gives 2 movement (1 per step), Gather gathers 2 materials on a gathering node with no enemy on it, ' +
        'Build builds a Barricade or Tower (or buys a base upgrade on the Base tile) and Rest heals you 2 health. ' +
        'In Combat, Move gives 2 movement or starts an engagement, Gather starts an engagement or rerolls 1 die, ' +
        'Build repairs 2 health and Rest heals you 2 health or rerolls all your dice.',
    )
    const home = startHomeParts(base, defaultContent)
    expect(home.start).toBe('You start on a free base hex of your choice, with 15 health.')
    expect(home.dice).toBe(ruleLineFor('player.startingDice', base, defaultContent))
    expect(home.skills).toBe(ruleLineFor('player.starterSkills', base, defaultContent))
    expect(home.deck).toMatch(/^Your deck holds 10 cards: .+ the bottom half for Combat\.$/)
    expect(home.prepare).toMatch(/^Move gives 2 movement .+ Rest heals you 2 health\.$/)
    expect(home.combat).toMatch(
      /^Move gives 2 movement or starts an engagement, .+ rerolls all your dice\.$/,
    )
    expect(
      startHomeParts(
        With((c) => ({ ...c, combat: { ...c.combat, model: 'exchange' as const } })),
        defaultContent,
      ).combat,
    ).toBeNull()
    const anyHex = With((c) => ({ ...c, rulings: { ...c.rulings, gatherNeedsNode: false } }))
    expect(startText(anyHex, defaultContent)).toMatch(
      /Gather gathers 2 materials on a hex with no enemy on it, Build builds/,
    )
    const two = With((c) => ({
      ...c,
      player: { ...c.player, maxHealth: 12, startingDice: 2, starterSkills: ['strike'] },
    }))
    expect(startText(two, defaultContent)).toMatch(
      /12 health, 2 action dice and 1 Skill your dice can fire: Strike \(Sword: 2 damage to 1 enemy within 1 hex\)\. An action die has 6 faces: .+ and Blank \(no effect\)\. Your deck/,
    )
    const exchange = With((c) => ({ ...c, combat: { ...c.combat, model: 'exchange' as const } }))
    expect(startText(exchange, defaultContent)).toMatch(
      /The Guard Skill and your cards' bottom halves give you guard: points that take enemy damage before your health and are lost at the end of each exchange, after the enemy attack\./,
    )
    expect(startText(exchange, defaultContent)).not.toMatch(/In Combat,/)
    for (const path of ['player.maxHealth', 'deck.preset'])
      expect(ruleLineFor(path, base, defaultContent)).toBe(startText(base, defaultContent))
    expect(ruleLineFor('player.startingDice', base, defaultContent)).toBe(
      'You start with 1 action die. An action die has 6 faces: Sword, Wand, Bow, Shield, Star (fits any Skill slot) and Blank (no effect).',
    )
    expect(ruleLineFor('player.startingDice', two, defaultContent)).toMatch(
      /^You start with 2 action dice\. /,
    )
    expect(ruleLineFor('player.starterSkills', base, defaultContent)).toBe(
      'You start with 4 Skills your dice can fire: Strike (Sword: 2 damage to 1 enemy within 1 hex), Shot (Bow: 1 damage to 1 enemy within 2 hexes), Mend (Wand: heal 1 health) and Guard (Shield: gain 2 guard). The Guard Skill gives you guard: points that take enemy damage before your health and are lost when the engagement ends.',
    )
    expect(ruleLineFor('player.unknown', base, defaultContent)).toBeNull()
    expect(ruleLineFor('base.startingHealth', base, defaultContent)).toBe(
      "The base starts with 20 health. The base upgrades are the Shop and Training tiers. Each adds 5 to the base's maximum health and to its health. Build cards can buy only Shop I and Training I.",
    )
    const weak = With((c) => ({ ...c, base: { startingHealth: 9, healthPerUpgrade: 3 } }))
    expect(ruleLineFor('base.startingHealth', weak, defaultContent)).toBe(
      "The base starts with 9 health. The base upgrades are the Shop and Training tiers. Each adds 3 to the base's maximum health and to its health. Build cards can buy only Shop I and Training I.",
    )
    expect(ruleLineFor('base.healthPerUpgrade', weak, defaultContent)).toBe(
      "Each base upgrade adds 3 to the base's maximum health and to its health.",
    )
    expect(ruleLineFor('base.unknown', weak, defaultContent)).toBeNull()
  })

  it('round: Prepare then Combat, and the co-op turn order follows rulings (5.1, 16.4, 16.8)', () => {
    expect(roundText(base)).toMatch(/^Each round is Prepare, then Combat/)
    expect(roundText(base)).toMatch(/in Prepare and in Combat you take turns one hand at a time\./)
    const exchange = With((c) => ({ ...c, combat: { ...c.combat, model: 'exchange' } }))
    expect(roundText(exchange)).toMatch(
      /in Prepare you take turns one hand at a time, and in Combat you take turns one exchange at a time\./,
    )
    const full = With((c) => ({ ...c, rulings: { ...c.rulings, coopPrepareOrder: 'full-turn' } }))
    expect(roundText(full)).toMatch(
      /in Prepare each player plays a whole deck in turn, and in Combat you take turns one hand at a time\./,
    )
    const solo = With((c) => ({ ...c, players: { min: 1, max: 1 } }))
    expect(roundText(solo)).not.toMatch(/take turns/)
    expect(ruleLineFor('rulings.coopPrepareOrder', full, defaultContent)).toBe(roundText(full))
  })

  it('reveal: the step cost follows tiles.revealMoveCost', () => {
    expect(revealText(base)).toMatch(/costs 1 movement\./)
    const two = With((c) => ({ ...c, tiles: { ...c.tiles, revealMoveCost: 2 } }))
    expect(revealText(two)).toMatch(/costs 2 movement\./)
  })

  it('reveal: a step onto Lake or Mountain places the tile, pays the step and stays put (row 61)', () => {
    expect(revealText(base)).toMatch(
      /If the new tile puts Lake or Mountain under that step, the tile is still placed and the movement spent, but you stay where you were\./,
    )
  })

  it('10.3 reveal: the line ends with the empty tile deck stopping steps off the edge', () => {
    expect(revealText(base)).toMatch(
      / When the tile deck is empty, you cannot step off the edge\.$/,
    )
  })

  it('tile sites: the Base tile starts alone and each revealed tile brings its nodes (3.5, Table 1)', () => {
    expect(tileSitesText(defaultContent)).toBe(
      'The run starts with the Base tile alone, which has no gathering node or spawn node. Each Countryside tile brings 1 or 2 gathering nodes and 1 spawn node. Each Core tile, drawn after them, brings 1 gathering node, 1 spawn node and 1 elite spawn node.',
    )
    const noCoreElite = {
      tiles: defaultContent.tiles.map((t) =>
        t.kind === 'core' && t.id === defaultContent.tiles.find((u) => u.kind === 'core')?.id
          ? {
              ...t,
              hexes: t.hexes.map((h) => (h.site === 'elite-spawn-node' ? { ...h, site: null } : h)),
            }
          : t,
      ),
    }
    expect(tileSitesText(noCoreElite)).toMatch(
      /Each Core tile, drawn after them, brings 1 gathering node, 1 spawn node and up to 1 elite spawn node\.$/,
    )
  })

  it('the Event Calendar fields: each system line from config, and a note when not in play', () => {
    const calendar = base.calendar
    if (!calendar) throw new Error('the default config has the Event Calendar group')
    expect(calendarText(calendar)).toBe(
      'The Event Calendar is off: every spawn node and elite spawn node spawns at each Combat, as in the written rules.',
    )
    const respite =
      'A Respite gives each player who is not knocked out 3 health and the base 3 health, never above the maximum.'
    expect(respiteText(calendar)).toBe(respite)
    expect(calendarText(calendar, 'sundial')).toBe(
      `Sundial: 1 day each round, in a ring of 8 days: Dawn (no enemies, a Respite), Raid, Raid, Harvest, Raid, Feast (a Respite), Blood Moon (1 extra elite) and Raid. After every 8 rounds, each number of grunts or elites a day spawns rises by 1, unless it is 0. ${respite}`,
    )
    expect(calendarText(calendar, 'threat-dice')).toBe(
      `Threat dice: 1 die in round 1, and 1 more every 3 rounds. The faces are Calm, Raid, Raid, Raid, Elite and Boon. ${respite}`,
    )
    expect(calendarText(calendar, 'notoriety')).toBe(
      `Notoriety ladder: Notoriety climbs 1 rung every 3 rounds and 1 rung at each new milestone, and each new rung gives a Respite. Each spawn node spawns 1 grunt and each elite spawn node 1 elite, plus 1 more for every 3 rungs. Every 3 rungs, 1 elite also comes to the spawn node or elite spawn node nearest the base. ${respite}`,
    )
    const quick = {
      ...calendar,
      threatDice: { ...calendar.threatDice, startDice: 2, addDieEvery: 1 },
      notoriety: { ...calendar.notoriety, eliteEveryRungs: 1 },
      sundial: {
        ...calendar.sundial,
        days: calendar.sundial.days.filter((d) => d.boon !== 'respite'),
      },
    }
    expect(calendarText(quick, 'threat-dice')).toMatch(
      /^Threat dice: 2 dice in round 1, and 1 more every round\./,
    )
    expect(calendarText(quick, 'notoriety')).toMatch(/ Every rung, 1 elite also comes/)
    expect(calendarText(quick, 'sundial')).not.toMatch(/Respite/)
    const [dawn, raid] = calendar.sundial.days
    expect(sundialDayGloss(raid!)).toBeNull()
    expect(sundialDayText(dawn!)).toBe('Dawn (no enemies, a Respite)')
    expect(sundialDayText({ ...raid!, name: 'Harvest', boon: 'harvest' })).toBe('Harvest')
    expect(sundialDayText({ ...raid!, name: 'Fair', boon: 'harvest', extraElites: 2 })).toBe(
      'Fair (2 extra elites, a Harvest)',
    )
    expect(ruleLineFor('calendar.system', base, defaultContent)).toBe(calendarText(calendar))
    expect(ruleLineFor('calendar.sundial.eraEvery', base, defaultContent)).toBe(
      'Sundial: After every 8 rounds, each number of grunts or elites a day spawns rises by 1, unless it is 0. Not in play: the Event Calendar is off.',
    )
    expect(ruleLineFor('calendar.sundial.days', base, defaultContent)).toBe(
      'Sundial: 1 day each round, in a ring of 8 days: Dawn (no enemies, a Respite), Raid, Raid, Harvest, Raid, Feast (a Respite), Blood Moon (1 extra elite) and Raid. Not in play: the Event Calendar is off.',
    )
    expect(defaultConfigMeta['calendar.sundial.eraEvery']?.help).toBe(
      'One lap of the Sundial lasts this many rounds. After each lap, each number of grunts or elites a day spawns rises by 1, unless it is 0. The lap counts rounds on its own, apart from the ring of days: 8 (default) is one trip round the ring of 8 days, and any other value ends a lap partway round it.',
    )
    expect(calendarText(calendar, 'sundial')).toContain(
      'each number of grunts or elites a day spawns rises by 1, unless it is 0.',
    )
    for (const system of ['sundial', 'notoriety'] as const)
      expect(calendarText(calendar, system)).not.toMatch(/enemies or elites|spawns 1 enemy/)
    expect(ruleLineFor('calendar.respite.heal', base, defaultContent)).toBe(
      `${respite} Not in play: the Event Calendar is off.`,
    )
    const dice: GameConfig = { ...base, calendar: { ...calendar, system: 'threat-dice' } }
    // Each sub-field gives only its own sentence; the whole line sits under the system field.
    expect(ruleLineFor('calendar.system', dice, defaultContent)).toBe(
      calendarText(calendar, 'threat-dice'),
    )
    expect(ruleLineFor('calendar.threatDice.startDice', dice, defaultContent)).toBe(
      'Threat dice: 1 die in round 1.',
    )
    expect(ruleLineFor('calendar.threatDice.addDieEvery', dice, defaultContent)).toBe(
      'Threat dice: 1 more die every 3 rounds.',
    )
    expect(ruleLineFor('calendar.threatDice.faces', dice, defaultContent)).toBe(
      'Threat dice: The faces are Calm, Raid, Raid, Raid, Elite and Boon.',
    )
    expect(ruleLineFor('calendar.threatDice', dice, defaultContent)).toBeNull()
    expect(ruleLineFor('calendar.notoriety.rungsPerGrunt', base, defaultContent)).toBe(
      'Notoriety ladder: Each spawn node spawns 1 grunt and each elite spawn node 1 elite, plus 1 more for every 3 rungs. Not in play: the Event Calendar is off.',
    )
    expect(ruleLineFor('calendar.notoriety.eliteEveryRungs', base, defaultContent)).toBe(
      'Notoriety ladder: Every 3 rungs, 1 elite also comes to the spawn node or elite spawn node nearest the base. Not in play: the Event Calendar is off.',
    )
    expect(ruleLineFor('calendar.respite.repair', dice, defaultContent)).toBe(respite)
    expect(ruleLineFor('calendar.sundial.eraEvery', dice, defaultContent)).toMatch(
      /^Sundial: After every 8 rounds, .* Not in play: the Event Calendar is set to Threat dice\.$/,
    )
    expect(ruleLineFor('calendar.notoriety.rungEvery', dice, defaultContent)).toBe(
      'Notoriety ladder: Notoriety climbs 1 rung every 3 rounds and 1 rung at each new milestone, and each new rung gives a Respite. Not in play: the Event Calendar is set to Threat dice.',
    )
    const before: GameConfig = { ...base, calendar: undefined }
    expect(ruleLineFor('calendar.system', before, defaultContent)).toBeNull()
  })

  it('spawning: the counts the /tiles legend gives, with a new tile delay named (rows 64, 66)', () => {
    expect(spawnText(base)).toBe(
      'A spawn node gets 1 grunt at each Combat. An elite spawn node gets 1 elite at each Combat.',
    )
    expect(siteText('spawn-node', base, defaultContent)).toBe('It gets 1 grunt at each Combat.')
    const late = With((c) => ({ ...c, spawn: { ...c.spawn, newTileDelay: 2 } }))
    expect(spawnText(late)).toMatch(
      /grunt at each Combat, from 2 rounds after its tile is revealed\. An elite/,
    )
  })

  it('sites: Table 1 functions, with spawn options named (rows 64, 66, 68, 70)', () => {
    expect(siteText('base', base, defaultContent)).toBe(
      "The players defend it. Stand on the Base tile and play a Build card to buy an upgrade with materials. Shop I costs 4 materials. Training I costs 3 materials. Once Shop I is bought, buy cards there with currency, without playing a card. Training I opens the Training Ground's Skill draft.",
    )
    expect(siteText('gathering-node', base, defaultContent)).toBe(
      materialsText(base, defaultContent),
    )
    expect(siteText('gathering-node', base, defaultContent)).toContain(
      '(2 materials for the starter Gather card)',
    )
    const free = With((c) => ({ ...c, rulings: { ...c.rulings, gatherNeedsNode: false } }))
    expect(siteText('gathering-node', free, defaultContent)).toBe(
      materialsText(free, defaultContent),
    )
    expect(siteText('spawn-node', base, defaultContent)).toBe('It gets 1 grunt at each Combat.')
    expect(siteText('elite-spawn-node', base, defaultContent)).toBe(
      'It gets 1 elite at each Combat.',
    )
    const varied = With((c) => ({
      ...c,
      spawn: { ...c.spawn, perSeat: true, newTileDelay: 1, nodeRange: 3 },
    }))
    expect(siteText('spawn-node', varied, defaultContent)).toBe(
      'It gets 1 grunt for each 2 players, rounded up, at each Combat, from 1 round after its tile is revealed, if a player figure, a Barricade, a Tower or any hex of the Base tile is within 3 hexes.',
    )
    const ramped = With((c) => ({ ...c, spawn: { ...c.spawn, rampEvery: 3 } }))
    expect(siteText('elite-spawn-node', ramped, defaultContent)).toBe(
      'It gets 1 elite at each Combat, and 1 more for every 3 rounds after round 1.',
    )
    const both = With((c) => ({ ...c, spawn: { ...c.spawn, rampEvery: 1, perSeat: true } }))
    expect(siteText('spawn-node', both, defaultContent)).toBe(
      'It gets 1 grunt for each 2 players, rounded up, at each Combat, and 1 more each round after round 1.',
    )
    const line = (path: string, config: GameConfig) => ruleLineFor(path, config, defaultContent)
    expect(line('spawn.rampEvery', base)).toBe(
      'A spawn node gets 1 grunt at each Combat. An elite spawn node gets 1 elite at each Combat.',
    )
    expect(line('spawn.rampEvery', varied)).toMatch(
      /^A spawn node gets 1 grunt for each 2 players, rounded up, at each Combat, .* within 3 hexes. An elite spawn node gets 1 elite for each 2 players, /,
    )
    expect(line('spawn.newTileDelay', base)).toBe(
      'The spawn nodes and elite spawn nodes of a new tile spawn from the first Combat after the tile is revealed.',
    )
    expect(line('spawn.newTileDelay', varied)).toBe(
      'The spawn nodes and elite spawn nodes of a new tile spawn from 1 round after the tile is revealed.',
    )
    expect(line('spawn.perSeat', base)).toBe(
      'Each spawn node and elite spawn node spawns 1 enemy, for any number of players.',
    )
    expect(line('spawn.perSeat', varied)).toBe(
      'Each spawn node and elite spawn node spawns 1 enemy for each 2 players, rounded up.',
    )
    expect(line('spawn.nodeRange', base)).toBe(
      'Each spawn node and elite spawn node spawns at each Combat, however far the players are.',
    )
    expect(line('spawn.nodeRange', varied)).toBe(
      'A spawn node or elite spawn node spawns only if a player figure, a Barricade, a Tower or any hex of the Base tile is within 3 hexes.',
    )
    expect(line('spawn.unknown', base)).toBeNull()
  })

  it('Gather: node rule and off-node amount follow config, and an enemy on the hex blocks it (6.9, rows 59, 67)', () => {
    expect(gatherText(2, base)).toBe(
      'Gather 2 on an unspent gathering node with no enemy on it (the node is spent)',
    )
    const off = With((c) => ({ ...c, gather: { offNodeAmount: 1 } }))
    expect(gatherText(2, off)).toMatch(/; 1 on any other hex with no enemy on it$/)
    const free = With((c) => ({ ...c, rulings: { ...c.rulings, gatherNeedsNode: false } }))
    expect(gatherText(2, free)).toBe(
      'Gather 2 on any hex with no enemy on it (an unspent gathering node is spent)',
    )
    for (const config of [base, off, free]) {
      expect(gatherText(2, config)).toContain('with no enemy on it')
      expect(materialsText(config, defaultContent)).toContain('with no enemy on it')
      expect(siteText('gathering-node', config, defaultContent)).toContain('with no enemy on it')
    }
  })

  it('Combat: each model has its own text; enemy dice come from each record (Spec v2 9.6)', () => {
    expect(combatText(base, 'engage', defaultContent)).toMatch(
      /^Play a card's Engage option \(on Move and Gather\) to start an engagement, even with no enemy near\. You roll your dice from where you stand, and each enemy next to you rolls its enemy dice\. A grunt rolls 1, an elite 2\. A Skill can hit any enemy within its range, not only the enemies next to you\. /,
    )
    const elite = {
      cards: [],
      enemies: { enemies: [{ ...defaultContent.enemies.enemies[1]!, dice: 3 }] },
    }
    expect(combatText(base, 'engage', elite)).toMatch(
      /each enemy next to you rolls its enemy dice\. An elite rolls 3\. /,
    )
    expect(combatText(base, 'engage', elite)).toMatch(
      /^Play a card's Engage option to start an engagement/,
    )
    expect(combatText(base, 'engage', defaultContent)).toMatch(
      /Combat ends when every hand and deck is empty/,
    )
    expect(combatText(base, 'engage', defaultContent)).toContain(
      `not only the enemies next to you. ${rollsText(base)} Put your dice on your Skills one at a time.`,
    )
    expect(rollsText(base)).toMatch(/keep the dice you want and roll the others again/)
    expect(combatText(base, 'exchange', defaultContent)).not.toContain(rollsText(base))
    expect(combatText(base, 'exchange', defaultContent)).toBe(
      'In each exchange you draw a new hand, roll, play cards and fire Skills. Then each enemy next to you that targets you rolls its enemy dice at you. The exchanges go on until every deck is empty.',
    )
  })

  it('enemy dice: one phrase for when they hit, whose dice, and guard first (7.8 steps 7-8, row 72)', () => {
    expect(enemyHitText(base, { guard: false })).toBe(
      'When you choose End engagement or no dice are left to place, the enemy dice hit you at once, even the dice of an enemy you defeated.',
    )
    expect(combatText(base, 'engage', defaultContent, { guard: false })).not.toMatch(/guard/)
    expect(combatText(base, 'engage', defaultContent)).toContain(
      'Your guard takes the damage first, then your health. Any guard you have left is lost when the engagement ends. ',
    )
    expect(enemyHitText(base)).toBe(
      'When you choose End engagement or no dice are left to place, the enemy dice hit you at once, even the dice of an enemy you defeated. Your guard takes the damage first, then your health.',
    )
    const cancelled = With((c) => ({
      ...c,
      combat: { ...c.combat, engage: { ...c.combat.engage, defeatedDice: 'cancelled' } },
    }))
    expect(enemyHitText(cancelled)).toMatch(/except the dice of an enemy you defeated/)
    expect(combatText(base, 'engage', defaultContent)).toContain(
      `${enemyHitText(base)} Any guard you have left is lost when the engagement ends. `,
    )
    expect(ruleLineFor('combat.engage.defeatedDice', cancelled, defaultContent)).toBe(
      enemyHitText(cancelled),
    )
  })

  it('enemy die: the faces and the damage of each follow config (Table 4)', () => {
    expect(enemyDieText(base)).toBe(
      'An enemy die has 2 Hit faces, 3 Miss faces and 1 Special face. A Hit deals 1 damage, a Special 2, a Miss none.',
    )
    const harsh = With((c) => ({
      ...c,
      combat: {
        ...c.combat,
        engage: {
          ...c.combat.engage,
          enemyDie: ['hit', 'hit', 'hit', 'special', 'special', 'special'],
          hitDamage: 2,
          specialDamage: 3,
        },
      },
    }))
    expect(enemyDieText(harsh)).toBe(
      'An enemy die has 3 Hit faces and 3 Special faces. A Hit deals 2 damage, a Special 3, a Miss none.',
    )
    expect(ruleLineFor('combat.engage.enemyDie', harsh, defaultContent)).toBe(
      `${enemyDieText(harsh)} ${enemyHitText(harsh)}`,
    )
    expect(ruleLineFor('combat.engage.hitDamage', harsh, defaultContent)).toBe(
      'A Hit face deals 2 damage.',
    )
    expect(ruleLineFor('combat.engage.specialDamage', harsh, defaultContent)).toBe(
      'A Special face deals 3 damage.',
    )
    expect(ruleLineFor('combat.engage.unknown', harsh, defaultContent)).toBeNull()
  })

  it('Combat: the Engage line names the enemy die faces before the dice hit (Table 4, 7.8)', () => {
    expect(combatText(base, 'engage', defaultContent)).toContain(
      `one at a time. ${enemyDieText(base)} ${enemyHitText(base)} `,
    )
    expect(combatText(base, 'exchange', defaultContent)).not.toContain(enemyDieText(base))
  })

  it('Combat opens on the board: enemies move, spawn nodes and elite spawn nodes spawn, then each Tower shoots (7.5, 7.3, 7.6)', () => {
    expect(combatOpenText(defaultContent)).toBe(
      'First the enemies move, then the spawn nodes and elite spawn nodes spawn and each Tower shoots.',
    )
    const unarmed = { defenses: defaultContent.defenses.filter((d) => !d.attack) }
    expect(combatOpenText(unarmed)).toBe(
      'First the enemies move, then the spawn nodes and elite spawn nodes spawn.',
    )
  })

  it("siege: when Combat ends, structures take each enemy record's siege damage (7.10-7.12)", () => {
    expect(siegeText(defaultContent)).toBe(
      'When Combat ends, each enemy next to a Barricade, a Tower or the base hits one of them, even when next to a player. It hits a Barricade first, then a Tower, then the base. A grunt deals 1 damage, an elite 3.',
    )
    const elite = { enemies: { enemies: [{ ...defaultContent.enemies.enemies[1]!, siege: 5 }] } }
    expect(siegeText(elite)).toMatch(/the base\. An elite deals 5 damage\.$/)
    const words = (text: string) =>
      text.split(/(?<=\.) /).map((sentence) => sentence.split(' ').length)
    expect(Math.max(...words(siegeText(defaultContent)))).toBeLessThanOrEqual(25)
    expect(
      Math.max(...words(combatText(base, 'engage', defaultContent)).slice(0, 3)),
    ).toBeLessThanOrEqual(25)
  })

  it('defenses: each cost, health, and effect from defenses.json, a Tower kill paying its builder by enemy, and the no enemy entering any defense hex, and the base health (Table 7, 12.3, 8.2, 9.8)', () => {
    expect(defenseText(base, defaultContent)).toBe(
      "A Barricade costs 2 materials and has 4 health. A Tower costs 4 materials and has 3 health; at each Combat, after the enemies move and spawn, it deals 2 damage to the nearest enemy within 2 hexes (when 2 are equally near, the player who built it chooses). When a Tower defeats an enemy, the player who built it gets that enemy's currency (a grunt 1, an elite 4). No enemy can enter a hex with a defense on it. The base starts with 20 health. The base upgrades are the Shop and Training tiers. Each adds 5 to the base's maximum health and to its health. Build cards can buy only Shop I and Training I.",
    )
    const tower = defaultContent.defenses[1]!
    const elite = { ...defaultContent.enemies.enemies[1]!, currency: 6 }
    const cheap = {
      defenses: [{ ...tower, cost: 1, attack: { damage: 3, range: 1 } }],
      enemies: { enemies: [elite] },
      cards: defaultContent.cards,
      upgrades: defaultContent.upgrades,
    }
    expect(defenseText({ ...base, base: { ...base.base, startingHealth: 9 } }, cheap)).toBe(
      "A Tower costs 1 material and has 3 health; at each Combat, after the enemies move and spawn, it deals 3 damage to the nearest enemy within 1 hex (when 2 are equally near, the player who built it chooses). When a Tower defeats an enemy, the player who built it gets that enemy's currency (an elite 6). No enemy can enter a hex with a defense on it. The base starts with 9 health. The base upgrades are the Shop and Training tiers. Each adds 5 to the base's maximum health and to its health. Build cards can buy only Shop I and Training I.",
    )
    expect(
      defenseText(base, { defenses: [], enemies: defaultContent.enemies, cards: [], upgrades: [] }),
    ).toBe(
      "The base starts with 20 health. Each base upgrade adds 5 to the base's maximum health and to its health.",
    )
    expect(
      defenseText(base, {
        defenses: [{ ...defaultContent.defenses[0]!, blocksEnemies: false }],
        enemies: defaultContent.enemies,
        cards: defaultContent.cards,
        upgrades: defaultContent.upgrades,
      }),
    ).toContain('No enemy can enter a hex with a defense on it.')
  })

  it('materials: any card gathers, the starter Gather amount as the example, where Gather works, and a node giving its materials once (6.7, rows 59, 67)', () => {
    expect(materialsText(base, defaultContent)).toBe(
      "Play a card's Gather option on a gathering node with no enemy on it to get its materials (2 materials for the starter Gather card). Each node gives its materials once, then it is spent for the rest of the run.",
    )
    expect(
      materialsText(
        With((c) => ({ ...c, gather: { offNodeAmount: 1 } })),
        defaultContent,
      ),
    ).toBe(
      "Play a card's Gather option on a gathering node with no enemy on it to get its materials (2 materials for the starter Gather card). Each node gives its materials once, then it is spent for the rest of the run. On any other hex with no enemy on it, a Gather option gets 1 material.",
    )
    expect(
      materialsText(
        With((c) => ({ ...c, rulings: { ...c.rulings, gatherNeedsNode: false } })),
        defaultContent,
      ),
    ).toBe(
      "Play a card's Gather option on any hex with no enemy on it to get its materials (2 materials for the starter Gather card). A gathering node it is played on gives materials once.",
    )
    const one = {
      cards: defaultContent.cards.map((c) =>
        c.top.kind === 'gather' ? { ...c, top: { ...c.top, amount: 1 } } : c,
      ),
    }
    expect(materialsText(base, one)).toMatch(/\(1 material for the starter Gather card\)\. Each/)
  })

  it('the /config Gather fields read the / Materials sentence, with the starter amount from the cards (6.7)', () => {
    const off = With((c) => ({ ...c, gather: { offNodeAmount: 1 } }))
    for (const path of ['gather.offNodeAmount', 'rulings.gatherNeedsNode']) {
      expect(ruleLineFor(path, base, defaultContent)).toBe(materialsText(base, defaultContent))
      expect(ruleLineFor(path, off, defaultContent)).toMatch(/a Gather option gets 1 material\.$/)
    }
    const one = {
      ...defaultContent,
      cards: defaultContent.cards.map((c) =>
        c.top.kind === 'gather' ? { ...c, top: { ...c.top, amount: 1 } } : c,
      ),
    }
    expect(ruleLineFor('gather.offNodeAmount', base, one)).toMatch(
      /\(1 material for the starter Gather card\)\. Each/,
    )
  })

  it('Combat end: discarding is named unless every card must be played (row 10)', () => {
    expect(combatEndText(base)).toBe(
      'Play or discard each card. Cards you do not play yet stay in your hand between engagements, and Combat ends when every hand and deck is empty.',
    )
    const must = With((c) => ({ ...c, rulings: { ...c.rulings, mandatoryPlays: true } }))
    expect(combatEndText(must)).toMatch(/^Play each card\. /)
    expect(combatText(must, 'engage', defaultContent)).toContain(combatEndText(must))
  })

  it('card step: the discard choice follows rulings.mandatoryPlays under both models', () => {
    expect(cardStepText(base, 'exchange')).toBe('Play or discard each card in your hand')
    expect(cardStepText(base, 'engage')).toBe(
      'Play or discard each card; Engage starts an engagement where you stand',
    )
    const must = With((c) => ({ ...c, rulings: { ...c.rulings, mandatoryPlays: true } }))
    expect(cardStepText(must, 'exchange')).toBe('Play each card in your hand')
    expect(cardStepText(must, 'engage')).toBe(
      'Play each card; Engage starts an engagement where you stand',
    )
    // The banner prints "Combat:" before this line, so it carries no label and colon of its own.
    for (const c of [base, must]) expect(cardStepText(c, 'engage')).not.toMatch(/:/)
    // One line like every other banner step: no full stop, and Engage uses the home page's verb.
    for (const c of [base, must]) {
      expect(cardStepText(c, 'engage')).not.toMatch(/\./)
      expect(combatText(c, 'engage', defaultContent)).toContain('to start an engagement')
      expect(cardStepText(c, 'engage')).toContain('Engage starts an engagement')
    }
  })

  it('target order: nearest structure first, pull distance, tie-break only for ties (9.3)', () => {
    expect(targetOrderText(base)).toBe(
      'Enemies head for the nearest Barricade, Tower or base hex and turn to a player only when the player is at least 2 hexes nearer. A player exactly 2 hexes nearer ties with a structure. Between tied targets they pick a player, then a Tower, then a Barricade, then the base.',
    )
    const plain = With((c) => ({
      ...c,
      rulings: {
        ...c.rulings,
        playerPullDistance: 0,
        targetTieBreak: ['base', 'tower', 'barricade', 'player'],
      },
    }))
    expect(targetOrderText(plain)).toBe(
      'Enemies head for the nearest Barricade, Tower, base hex or player. Between equally near targets they pick the base, then a Tower, then a Barricade, then a player.',
    )
    const one = With((c) => ({ ...c, rulings: { ...c.rulings, playerPullDistance: 1 } }))
    expect(targetOrderText(one)).toMatch(/A player exactly 1 hex nearer ties with a structure\./)
  })

  it('enemy move: the hexes each enemy moves follow config, and the field shows the target order (7.5)', () => {
    expect(enemyMoveText(base)).toBe(
      'At each Combat, before the spawn nodes and elite spawn nodes spawn, each enemy, oldest first, moves up to 2 hexes toward its target and stops next to it.',
    )
    const slow = With((c) => ({ ...c, combat: { ...c.combat, enemyMoveHexes: 1 } }))
    expect(enemyMoveText(slow)).toMatch(/moves up to 1 hex toward/)
    expect(ruleLineFor('combat.enemyMoveHexes', slow, defaultContent)).toBe(
      `${enemyMoveText(slow)} ${targetOrderText(slow)}`,
    )
  })

  it("enemy health: each enemy record's health, from enemies.json (Table 5)", () => {
    expect(enemyHealthText(defaultContent)).toBe('A grunt has 2 health, an elite 14.')
    const elite = { enemies: { enemies: [{ ...defaultContent.enemies.enemies[1]!, health: 9 }] } }
    expect(enemyHealthText(elite)).toBe('An elite has 9 health.')
    expect(enemyHealthText({ enemies: { enemies: [] } })).toBe('')
  })

  it('rolls: the rolls per engagement follow config, and the field shows the line (7.8 steps 3, 6)', () => {
    expect(rollsText(base)).toBe(
      "In an engagement you roll all your dice, then keep the dice you want and roll the others again, up to 3 rolls in all. The enemy dice roll only once, and a card's Reroll does not count as a roll.",
    )
    const two = With((c) => ({ ...c, combat: { ...c.combat, maxRolls: 2 } }))
    expect(rollsText(two)).toMatch(/up to 2 rolls in all/)
    const one = With((c) => ({ ...c, combat: { ...c.combat, maxRolls: 1 } }))
    expect(rollsText(one)).toMatch(
      /^In an engagement you roll all your dice once and do not roll them again\./,
    )
    expect(ruleLineFor('combat.maxRolls', two, defaultContent)).toBe(rollsText(two))
  })

  it('move cost: a step next to an enemy follows config, and the field shows the line (6.9, row 76)', () => {
    expect(moveCostText(base, defaultContent)).toBe(
      'You cannot move into a hex that has an enemy, and a step onto a hex next to an enemy costs 1 movement, the same as each step.',
    )
    const two = With((c) => ({ ...c, combat: { ...c.combat, moveCostNextToEnemy: 2 } }))
    expect(moveCostText(two, defaultContent)).toBe(
      'You cannot move into a hex that has an enemy, and a step onto a hex next to an enemy costs 2 movement instead of 1; Blink ignores that cost.',
    )
    expect(ruleLineFor('combat.moveCostNextToEnemy', two, defaultContent)).toBe(
      moveCostText(two, defaultContent),
    )
  })

  it('target: the short form / prints names the player pull (9.3, row 56)', () => {
    expect(targetText(base)).toBe(
      'Enemies head for the nearest Barricade, Tower or base hex and turn to a player only when the player is at least 2 hexes nearer.',
    )
    expect(targetOrderText(base).startsWith(targetText(base))).toBe(true)
  })

  it('bought cards: the line names the smallest deck in replace-starter mode (13.1, 18.1)', () => {
    expect(boughtCardsText(base)).toBe(
      'A card you buy goes to your discard pile and adds to your deck; no starter card leaves it.',
    )
    const replace = With((c) => ({
      ...c,
      options: { ...c.options, boughtCards: 'replace-starter' as const },
      deck: { ...c.deck, minimumSize: 8 },
    }))
    expect(boughtCardsText(replace)).toBe(
      'A card you buy goes to your discard pile; then, if you have more than 8 cards, you return a starter card from your deck or discard pile and it leaves the game.',
    )
    expect(ruleLineFor('deck.minimumSize', replace, defaultContent)).toBe(boughtCardsText(replace))
    expect(ruleLineFor('options.boughtCards', base, defaultContent)).toBe(boughtCardsText(base))
  })

  it('bought cards on /: the add-mode line ends at the deck and leaves the starter point to /config (critique pass 66)', () => {
    expect(boughtCardsHomeText(base)).toBe(
      'A card you buy goes to your discard pile and adds to your deck.',
    )
    const replace = With((c) => ({
      ...c,
      options: { ...c.options, boughtCards: 'replace-starter' as const },
    }))
    expect(boughtCardsHomeText(replace)).toBe(boughtCardsText(replace))
  })

  it('figures per hex: the line names the limit, on the base too (3.8, 4.6)', () => {
    expect(figuresPerHexText(base)).toBe(
      'A hex holds at most 1 player figure, on the base too: you cannot move into a hex where another figure stands, and a knocked-out player who finds no free base hex stays out 1 more round.',
    )
    const two = With((c) => ({ ...c, rulings: { ...c.rulings, figuresPerHex: 2 } }))
    expect(figuresPerHexText(two)).toBe(
      'A hex holds at most 2 player figures, on the base too: you cannot move into a hex where 2 other figures stand, and a knocked-out player who finds no free base hex stays out 1 more round.',
    )
    expect(ruleLineFor('rulings.figuresPerHex', two, defaultContent)).toBe(figuresPerHexText(two))
  })

  it('move blocks: Lake, Mountain, an enemy and the figure limit block a step; defenses do not (3.4, 3.8, 6.9)', () => {
    expect(moveBlockText(base)).toBe(
      'You cannot step onto a Lake or Mountain hex, a hex with an enemy or a hex where another player stands (on the base too). You can step onto a Barricade or a Tower.',
    )
    const two = With((c) => ({ ...c, rulings: { ...c.rulings, figuresPerHex: 2 } }))
    expect(moveBlockText(two)).toMatch(
      /a hex where 2 other players stand \(on the base too\)\. You can/,
    )
  })

  it('blocked enemy: the line names the blockers and what a blocked enemy does (9.7)', () => {
    expect(blockedPathText(base)).toBe(
      'Enemies, player figures, Barricades, Towers, Lake and Mountain hexes block an enemy. If every path to its target is blocked, the enemy moves toward the next nearest target; if no path reaches any target, it does not move.',
    )
    const wait = With((c) => ({
      ...c,
      rulings: { ...c.rulings, blockedPathRule: 'wait' as const },
    }))
    expect(blockedPathText(wait)).toBe(
      'Enemies, player figures, Barricades, Towers, Lake and Mountain hexes block an enemy. If every path to its target is blocked, the enemy waits where it is.',
    )
    expect(ruleLineFor('rulings.blockedPathRule', wait, defaultContent)).toBe(blockedPathText(wait))
  })

  it('forced reveal: off reveals only on a step; on names the round-end reveal (6.7, row 63)', () => {
    expect(forcedRevealText(base)).toBe(
      'A tile is revealed only when a player steps off the edge of the map.',
    )
    const three = With((c) => ({ ...c, clock: { forcedRevealEvery: 3 } }))
    expect(forcedRevealText(three)).toBe(
      'At round end, if no tile was revealed in the last 3 rounds and the tile deck is not empty, the top tile is placed next to the map, in the free tile space nearest the base.',
    )
    const one = With((c) => ({ ...c, clock: { forcedRevealEvery: 1 } }))
    expect(forcedRevealText(one)).toMatch(/in the last 1 round and/)
    expect(ruleLineFor('clock.forcedRevealEvery', three, defaultContent)).toBe(
      forcedRevealText(three),
    )
  })

  it('build levels: levelled names what Build cards reach; any tier reaches every tier (11.4, 12.1)', () => {
    expect(buildLevelsText(base, defaultContent)).toBe(
      'A Build card buys a base upgrade only up to its Build level, the numeral after Build on the card in play (not the card level). The starter Build card is Build I. Build I buys tier I. Build cards can buy only Shop I and Training I. Defenses have no tiers: any Build card builds a Barricade or Tower.',
    )
    const tiered = {
      ...defaultContent,
      defenses: defaultContent.defenses.map((d) => (d.id === 'tower' ? { ...d, level: 2 } : d)),
    }
    expect(buildLevelsText(base, tiered)).toContain(
      'Any Build card builds a Barricade; a Tower needs Build II or higher.',
    )
    const any = With((c) => ({ ...c, rulings: { ...c.rulings, buildLevels: 'any' as const } }))
    expect(buildLevelsText(any, defaultContent)).toBe(
      'A Build card buys the next tier of an upgrade track and builds any defense, whatever its level.',
    )
    expect(ruleLineFor('rulings.buildLevels', base, defaultContent)).toBe(
      buildLevelsText(base, defaultContent),
    )
  })

  it('defenses on gathering nodes: ticked allows a node hex, unticked forbids it (12.2, row 14)', () => {
    expect(buildOnNodeText(base)).toBe(
      'A defense is built on your hex or a hex next to it, one per hex. It may stand on a gathering node hex, and the node still works for Gather.',
    )
    const off = With((c) => ({ ...c, rulings: { ...c.rulings, buildOnNode: false } }))
    expect(buildOnNodeText(off)).toBe(
      'A defense is built on your hex or a hex next to it, one per hex. It may not stand on a gathering node hex.',
    )
    expect(ruleLineFor('rulings.buildOnNode', off, defaultContent)).toBe(buildOnNodeText(off))
  })

  it('supplies: copies per card and Skill, and the level fallback (Tables 8-9, row 18)', () => {
    expect(suppliesText(base, defaultContent)).toBe(
      'The Shop offers cards from 3 supplies, one for each level from 1 to 3, with 2 copies of each card (28 cards in all), and the Training Ground draft offers Skills from 3 supplies, one for each level, with 1 copy of each Skill (14 Skills in all). Each draws from the highest level opened, or from a lower level when that one runs out. Build cards can buy only Shop I and Training I, so only the level 1 supplies open.',
    )
    const build = (level: number) => (c: (typeof defaultContent.cards)[number]) =>
      c.top.kind === 'build' ? { ...c, top: { ...c.top, level } } : c
    const twoUp = { ...defaultContent, cards: defaultContent.cards.map(build(2)) }
    expect(suppliesText(base, twoUp)).toMatch(
      /Build cards can buy only Shop I and Shop II and Training I and Training II, so only the supplies up to level 2 open\.$/,
    )
    const noBuild = { ...defaultContent, cards: defaultContent.cards.map(build(0)) }
    expect(suppliesText(base, noBuild)).toMatch(
      /Build cards can buy nothing, so no supply opens\.$/,
    )
    const shopTwo = {
      ...defaultContent,
      upgrades: defaultContent.upgrades.map((u) =>
        u.id === 'shop-1' ? { ...u, opensLevel: 2 as const } : u,
      ),
    }
    expect(suppliesText(base, shopTwo)).toMatch(
      /so the Shop opens only its supplies up to level 2 and the Training Ground opens only its level 1 supply\.$/,
    )
    const any = With((c) => ({ ...c, rulings: { ...c.rulings, buildLevels: 'any' as const } }))
    expect(suppliesText(any, defaultContent)).toMatch(/when that one runs out\.$/)
    const one = With((c) => ({ ...c, supplies: { copiesPerCard: 1, copiesPerSkill: 3 } }))
    expect(suppliesText(one, defaultContent)).toMatch(
      /with 1 copy of each card \(14 cards in all\)/,
    )
    expect(suppliesText(one, defaultContent)).toMatch(
      /with 3 copies of each Skill \(42 Skills in all\)/,
    )
    expect(ruleLineFor('supplies.copiesPerSkill', one, defaultContent)).toBe(
      suppliesText(one, defaultContent),
    )
  })

  it('starter return: one fixed line, read by the dialog', () => {
    expect(returnStarterText()).toMatch(/starter card leaves your deck/)
    expect(returnStarterText('Player 2')).toBe(
      "Player 2 bought a card, so a starter card leaves Player 2's deck for good.",
    )
  })

  it('starter return: the dialog title names the choice', () => {
    expect(returnStarterTitle()).toBe('Return a starter card')
  })

  it('play settings: the footer settings group has a plain legend', () => {
    expect(playSettingsTitle()).toBe('Settings')
  })

  it('reset confirm: one question names what the reset clears', () => {
    expect(resetConfirmQuestion()).toBe('Reset every value to the standard rules?')
  })

  it('leave run confirm: one question and one note say the run can be resumed', () => {
    expect(leaveRunQuestion()).toBe('Leave this run?')
    expect(leaveRunNote()).toBe('You can resume it from the start panel.')
  })

  it('base curve title: the summary chart heading says when each bar is read', () => {
    expect(baseCurveTitle()).toBe('Base health at the start of each round')
  })

  it('target pick title: the engagement heading names the choice it asks for', () => {
    expect(targetPickTitle()).toBe('Choose a target')
  })

  it('seed hint: one sentence says what a seed does', () => {
    expect(seedHint()).toBe('The same seed and the same choices give the same game.')
  })

  it('rule citations: design-document tags become plain words; sections pass through', () => {
    expect(ruleCitation('Combat v3')).toBe('engagements')
    expect(ruleCitation('Combat v3 (siege)')).toBe('engagements (siege)')
    expect(ruleCitation('9.3, core loop v2 (open question 56)')).toBe(
      '9.3, core loop (open question 56)',
    )
    expect(ruleCitation('Core loop v2 (open question 55)')).toBe('core loop (open question 55)')
    expect(ruleCitation('7.8 step 8')).toBe('7.8 step 8')
  })

  it('config rules note: sections only; a field with none is not in the written rules (18.1)', () => {
    expect(configRuleNote('6.9')).toBe('Rule 6.9.')
    expect(configRuleNote('7.8, Combat v3')).toBe('Rule 7.8.')
    expect(configRuleNote('6.7 (core loop v2)')).toBe('Rule 6.7.')
    expect(configRuleNote('9.3, core loop v2 (open question 56)', new Set([56]))).toBe(
      'Rule 9.3 (rule reading 56).',
    )
    expect(configRuleNote('9.7 (open questions 2, 39)', new Set([56]))).toBe('Rule 9.7.')
    expect(configRuleNote('6.8 (open questions 11, 43)', new Set([11, 43]))).toBe(
      'Rule 6.8 (rule readings 11, 43).',
    )
    expect(configRuleNote('Core loop v2 (open question 55)', new Set([55]))).toBe(
      'Not in the written rules (rule reading 55).',
    )
    expect(configRuleNote('Table 4')).toBe('Rules: Table 4.')
    expect(configRuleNote('Table 6, 11.5')).toBe('Rules: Table 6, section 11.5.')
    expect(configRuleNote('Table 3, 6.7 (open question 12)', new Set([12]))).toBe(
      'Rules: Table 3, section 6.7 (rule reading 12).',
    )
    expect(configRuleNote('Combat v3')).toBe('Not in the written rules.')
    expect(configRuleNote('4.10, Table 3')).toBe('Rules 4.10, Table 3.')
    expect(configRuleNote('18.1, 13.1 (open question 44)')).toBe('Rules 18.1, 13.1.')
  })

  it('draft: slots and pool follow config (11.8)', () => {
    expect(draftTitle()).toBe('Skill draft: keep a Skill')
    const two = With((c) => ({ ...c, draft: { ...c.draft, unpicked: 'supply' } }))
    expect(draftFullText(base, 'Fireball')).toBe(
      `Your ${base.player.draftSlots} draft slots are full: Fireball replaces a Skill`,
    )
    expect(draftFullText(base, 'Fireball', 'Player 2')).toBe(
      `Player 2's ${base.player.draftSlots} draft slots are full: Fireball replaces a Skill`,
    )
    expect(draftPoolText(base)).toMatch(/go to your pool/)
    expect(draftPoolText(two)).toMatch(/back to the supply/)
    expect(draftPoolText(base, 'Player 2')).toBe(
      "The Skills Player 2 does not keep go to Player 2's pool. Later drafts offer them again.",
    )
    expect(draftPoolText(two, 'Player 2')).toBe(
      'The Skills Player 2 does not keep go back to the supply.',
    )
  })

  it('draft slots: the /config line states the full-slots rule (11.9)', () => {
    const n = base.player.draftSlots
    const swap = `With all ${n} draft slots full, a newly kept Skill replaces one of your drafted Skills, which goes to the bottom of its supply.`
    expect(draftSlotsText(base)).toBe(swap)
    expect(ruleLineFor('player.draftSlots', base, defaultContent)).toBe(swap)
    const skip = With((c) => ({ ...c, rulings: { ...c.rulings, fullBoardDraft: 'skip' } }))
    expect(ruleLineFor('rulings.fullBoardDraft', skip, defaultContent)).toBe(
      `With all ${n} draft slots full, a player has no Skill draft.`,
    )
    const slots = (k: number) => With((c) => ({ ...c, player: { ...c.player, draftSlots: k } }))
    expect(draftSlotsText(slots(1))).toMatch(/^With the 1 draft slot full, /)
    expect(draftSlotsText(slots(0))).toBe('With 0 draft slots, no player drafts a Skill.')
    expect(replaceSkillText()).toBe('The Skill you replace goes to the bottom of its supply.')
    expect(replaceSkillText('Player 3')).toBe(
      'The Skill Player 3 replaces goes to the bottom of its supply.',
    )
  })

  it('miniature limit and players follow config', () => {
    expect(miniatureLimitText(base)).toMatch(/^At most 20 enemies stand on the map/)
    expect(miniatureLimitText(base)).toMatch(/new grunt or elite/)
    expect(playersText(base)).toBe('1 to 4 players')
    expect(playersText(With((c) => ({ ...c, players: { min: 1, max: 1 } })))).toBe('1 player')
  })

  it('milestones: every id has a label with its numbers from config (17)', () => {
    for (const id of milestoneIds(m)) {
      const label = milestoneLabel(id, m, defaultContent)
      expect(label).not.toBe(id)
      expect(label).not.toMatch(/-|undefined/)
    }
    const custom = { ...m, surviveRounds: [8], tilesRevealed: 7, upgradesBought: 1, level: 3 }
    expect(milestoneIds(custom)[0]).toBe('survive-round-8')
    expect(milestoneLabel('survive-round-8', custom, defaultContent)).toBe('Survive to round 8')
    expect(milestoneLabel('reveal-tiles', custom, defaultContent)).toBe('Reveal 7 tiles')
    expect(milestoneLabel('buy-upgrades', custom, defaultContent)).toBe('Buy 1 base upgrade')
    expect(milestoneLabel('reach-level', custom, defaultContent)).toBe('Reach level 3')
    const skill = defaultContent.skills.find((s) => s.id === m.skillFired)!
    expect(milestoneLabel(`fire-${m.skillFired}`, custom, defaultContent)).toBe(
      `Fire ${skill.name}`,
    )
  })

  it('milestones: the goal line names the count and 2 kinds from config (17)', () => {
    expect(milestoneText(base, defaultContent)).toBe(
      'Along the way the run tracks 8 milestones, such as Survive to round 5 and Defeat an elite. With these rules 3 are out of reach: Fire Arcane Rain (a level 3 Skill, which needs Training III), Buy 3 base upgrades and Reveal 10 tiles. The run summary lists each one, met or not.',
    )
    const any = With((c) => ({
      ...c,
      rulings: { ...c.rulings, buildLevels: 'any' as const },
      milestones: { ...c.milestones, tilesRevealed: 8 },
    }))
    expect(milestoneText(any, defaultContent)).toMatch(
      /^Along the way the run tracks 8 milestones, such as .*\. The run summary lists/,
    )
    expect(milestoneText(any, defaultContent)).not.toMatch(/out of reach/)
    const tiles = With((c) => ({ ...c, rulings: { ...c.rulings, buildLevels: 'any' as const } }))
    expect(milestoneText(tiles, defaultContent)).toMatch(
      /tracks 8 milestones, such as .*\. With these rules 1 is out of reach: Reveal 10 tiles\. The run/,
    )
    const one = With((c) => ({ ...c, milestones: { ...c.milestones, surviveRounds: [7] } }))
    expect(milestoneText(one, defaultContent)).toMatch(
      /tracks 6 milestones, such as Survive to round 7 and Defeat an elite\. With these rules 3 are out of reach: /,
    )
    const none = With((c) => ({ ...c, milestones: { ...c.milestones, surviveRounds: [] } }))
    expect(milestoneText(none, defaultContent)).toMatch(/such as Defeat an elite and Fire /)
  })

  it('milestones: "Buy 3 base upgrades" is marked out of reach while every Build is Build I (row 78)', () => {
    expect(upgradesReachable(base, defaultContent).map((u) => u.id)).toEqual([
      'shop-1',
      'training-1',
    ])
    const out = 'out of reach: Build cards can buy only Shop I and Training I'
    expect(milestoneOutOfReach('buy-upgrades', base, defaultContent)).toBe(out)
    expect(ruleLineFor('milestones.upgradesBought', base, defaultContent)).toBe(
      `Buy 3 base upgrades (${out}).`,
    )
    const any = With((c) => ({ ...c, rulings: { ...c.rulings, buildLevels: 'any' } }))
    expect(upgradesReachable(any, defaultContent)).toHaveLength(defaultContent.upgrades.length)
    expect(upgradesReachNote(base, defaultContent)).toBe(
      'Build cards can buy only Shop I and Training I',
    )
    expect(upgradesReachNote(any, defaultContent)).toBeNull()
    expect(milestoneOutOfReach('buy-upgrades', any, defaultContent)).toBeNull()
    const two = With((c) => ({ ...c, milestones: { ...c.milestones, upgradesBought: 2 } }))
    expect(milestoneOutOfReach('buy-upgrades', two, defaultContent)).toBeNull()
    const marked = ['buy-upgrades', 'reveal-tiles', `fire-${m.skillFired}`]
    for (const id of milestoneIds(m).filter((i) => !marked.includes(i)))
      expect(milestoneOutOfReach(id, base, defaultContent)).toBeNull()
  })

  it('milestones: "Reveal 10 tiles" is marked out of reach with 8 tiles in the tile deck (row 4)', () => {
    const out = 'out of reach: the tile deck holds 8 tiles'
    expect(milestoneOutOfReach('reveal-tiles', base, defaultContent)).toBe(out)
    expect(ruleLineFor('milestones.tilesRevealed', base, defaultContent)).toBe(
      `Reveal 10 tiles (${out}).`,
    )
    const eight = With((c) => ({ ...c, milestones: { ...c.milestones, tilesRevealed: 8 } }))
    expect(milestoneOutOfReach('reveal-tiles', eight, defaultContent)).toBeNull()
    expect(ruleLineFor('milestones.tilesRevealed', eight, defaultContent)).toBe('Reveal 8 tiles.')
  })

  it('milestones: "Reach level 5" is marked out of reach when the maximum level is lower (18.1)', () => {
    const cap = (maxLevel: number | null) =>
      With((c) => ({ ...c, options: { ...c.options, maxLevel } }))
    const out = 'out of reach: the level stops at 4'
    expect(milestoneOutOfReach('reach-level', cap(4), defaultContent)).toBe(out)
    expect(ruleLineFor('milestones.level', cap(4), defaultContent)).toBe(`Reach level 5 (${out}).`)
    expect(milestoneOutOfReach('reach-level', cap(5), defaultContent)).toBeNull()
    expect(milestoneOutOfReach('reach-level', cap(null), defaultContent)).toBeNull()
  })

  it('milestones: "Fire Arcane Rain" is marked out of reach while Build cards buy only Training I (11.8, row 78)', () => {
    const out =
      'out of reach: a level 3 Skill needs Training III, and Build cards can buy only Training I'
    expect(milestoneOutOfReach('fire-arcane-rain', base, defaultContent)).toBe(out)
    expect(ruleLineFor('milestones.skillFired', base, defaultContent)).toBe(
      `Fire Arcane Rain (${out}).`,
    )
    expect(milestoneOutOfReach('fire-cleave', base, defaultContent)).toBeNull()
    expect(milestoneOutOfReach('fire-strike', base, defaultContent)).toBeNull()
    const any = With((c) => ({ ...c, rulings: { ...c.rulings, buildLevels: 'any' } }))
    expect(milestoneOutOfReach('fire-arcane-rain', any, defaultContent)).toBeNull()
  })

  it('milestones: every kind is always within reach or has a config that puts it out of reach (17)', () => {
    const kind = (id: string) =>
      id.replace(/^survive-round-\d+$/, 'survive-round').replace(/^fire-.+$/, 'fire')
    const always = ['survive-round', 'defeat-elite']
    const out: Record<string, [string, GameConfig]> = {
      fire: ['fire-arcane-rain', base],
      'buy-upgrades': ['buy-upgrades', base],
      'reveal-tiles': ['reveal-tiles', base],
      'reach-level': [
        'reach-level',
        With((c) => ({ ...c, options: { ...c.options, maxLevel: 4 } })),
      ],
    }
    expect([...new Set(milestoneIds(m).map(kind))].sort()).toEqual(
      [...always, ...Object.keys(out)].sort(),
    )
    for (const [id, config] of Object.values(out))
      expect(milestoneOutOfReach(id, config, defaultContent)).toMatch(/^out of reach: /)
    const worst = With((c) => ({ ...c, options: { ...c.options, maxLevel: 1 } }))
    for (const id of milestoneIds(m).filter((i) => always.includes(kind(i))))
      for (const config of [base, worst, ...Object.values(out).map(([, c]) => c)])
        expect(milestoneOutOfReach(id, config, defaultContent)).toBeNull()
  })

  it('/config: an Experience or Knockout field after the first gives only its own sentence', () => {
    const section = (group: 'experience' | 'knockout') =>
      Object.keys(base[group]).map((key) => ruleLineFor(`${group}.${key}`, base, defaultContent))
    for (const group of ['experience', 'knockout'] as const) {
      const [first, ...rest] = section(group)
      expect(rest.length).toBeGreaterThan(0)
      for (const own of rest) {
        expect(own).not.toBeNull()
        expect(own).not.toContain(first as string)
        expect((own as string).length).toBeLessThan((first as string).length)
      }
    }
    const flat = With((c) => ({ ...c, experience: { ...c.experience, stepIncrease: 0 } }))
    expect(ruleLineFor('experience.stepIncrease', flat, defaultContent)).toBe(
      'Each level after level 2 needs 3 more experience.',
    )
    const bonus = With((c) => ({ ...c, experience: { ...c.experience, eliteBonus: 2 } }))
    expect(ruleLineFor('experience.eliteBonus', bonus, defaultContent)).toBe(
      'A defeated elite gives 6 experience.',
    )
    const spawn = With((c) => ({ ...c, experience: { ...c.experience, levelPerEliteSpawn: true } }))
    const note = ' Not in play: the level rises by 1 each time an elite spawns.'
    expect(ruleLineFor('experience.eliteBonus', spawn, defaultContent)).toBe(
      `A defeated elite gives 4 experience.${note}`,
    )
    expect(ruleLineFor('experience.stepIncrease', spawn, defaultContent)).toMatch(
      new RegExp(`grows by 3\\.${note.replace(/\./g, '\\.')}$`),
    )
    expect(ruleLineFor('experience.levelPerEliteSpawn', spawn, defaultContent)).toBe(
      'The level rises by 1 each time an elite spawns. Experience does not raise the level.',
    )
    expect(ruleLineFor('experience.unknown', base, defaultContent)).toBeNull()
    const kept = With((c) => ({
      ...c,
      knockout: { ...c.knockout, loseMaterials: false, loseCurrency: false },
    }))
    expect(ruleLineFor('knockout.loseMaterials', kept, defaultContent)).toBe(
      'A knocked-out player keeps their materials.',
    )
    expect(ruleLineFor('knockout.loseCurrency', kept, defaultContent)).toBe(
      'A knocked-out player keeps their currency.',
    )
    expect(ruleLineFor('knockout.unknown', base, defaultContent)).toBeNull()
    expect(ruleLineFor('players.min', base, defaultContent)).toBe(
      'A new run can have 1 to 4 players.',
    )
    expect(ruleLineFor('players.max', base, defaultContent)).toBeNull()
    const two = With((c) => ({ ...c, players: { min: 2, max: 2 } }))
    expect(ruleLineFor('players.min', two, defaultContent)).toBe('A new run has 2 players.')
  })

  it('/config: a Base, Spawn, Each player or Enemy die field after the first gives only its own sentence', () => {
    const sections: readonly (readonly string[])[] = [
      Object.keys(base.base).map((k) => `base.${k}`),
      Object.keys(base.spawn).map((k) => `spawn.${k}`),
      ['player.maxHealth', 'player.startingDice', 'player.starterSkills'],
      Object.keys(base.combat.engage).map((k) => `combat.engage.${k}`),
    ]
    for (const paths of sections) {
      const [first, ...rest] = paths.map((p) => ruleLineFor(p, base, defaultContent))
      expect(rest.length).toBeGreaterThan(0)
      for (const own of rest) {
        expect(own).not.toBeNull()
        expect(own).not.toContain(first as string)
      }
    }
  })

  it('/config: the fields a phrase reads get that phrase; others get none', () => {
    const line = (path: string) => ruleLineFor(path, base, defaultContent)
    expect(line('miniatureLimit')).toBe(miniatureLimitText(base))
    expect(line('knockout.returnHealthDivisor')).toBe(knockoutText(base))
    expect(line('knockout.loseMaterials')).toBe('A knocked-out player loses all their materials.')
    expect(line('knockout.loseCurrency')).toBe('A knocked-out player loses all their currency.')
    expect(line('experience.firstStep')).toBe(levelText(base, defaultContent))
    expect(line('experience.stepIncrease')).toBe(
      'Level 3 needs 6 more experience, level 4 needs 9 more and each next step grows by 3.',
    )
    expect(line('experience.eliteBonus')).toBe('A defeated elite gives 4 experience.')
    expect(line('experience.levelPerEliteSpawn')).toBe(
      'Experience raises the level. An elite spawn does not.',
    )
    expect(line('draft.unpicked')).toBe(draftPoolText(base))
    expect(line('milestones.tilesRevealed')).toBe(
      'Reveal 10 tiles (out of reach: the tile deck holds 8 tiles).',
    )
    expect(line('milestones.surviveRounds')).toBe(
      'Survive to round 5, Survive to round 10 and Survive to round 15.',
    )
    expect(line('milestones.surviveRounds')).not.toContain(';')
    expect(line('combat.model')).toBe(
      `${combatText(base, 'engage', defaultContent)} ${siegeText(defaultContent)}`,
    )
    expect(line('rulings.mandatoryPlays')).toBe(combatEndText(base))
    expect(line('rulings.targetTieBreak')).toBe(targetOrderText(base))
    expect(line('rulings.playerPullDistance')).toBe(targetOrderText(base))
    expect(line('player.maxHealth')).toBe(startText(base, defaultContent))
    const capped = With((c) => ({ ...c, options: { ...c.options, maxLevel: 4 } }))
    expect(ruleLineFor('options.maxLevel', capped, defaultContent)).toBe(
      levelText(capped, defaultContent),
    )
    expect(ruleLineFor('options.maxLevel', capped, defaultContent)).toMatch(
      /The level stops at 4\.$/,
    )
    expect(line('supplies.copiesPerCard')).toBe(suppliesText(base, defaultContent))
    expect(line('supplies.copiesPerSkill')).toBe(suppliesText(base, defaultContent))
  })
})

describe('rule text edges that survive mutation', () => {
  const noUpgrades = { ...defaultContent, upgrades: [] }

  it('knockout: a return share past one quarter reads as a fraction (14.2)', () => {
    const fifth = With((c) => ({ ...c, knockout: { ...c.knockout, returnHealthDivisor: 5 } }))
    expect(knockoutText(fifth)).toContain('with 1/5 of their maximum health, rounded up.')
  })

  it('tile sites: a tile kind with no node says so (3.5, Table 1)', () => {
    const bare = {
      tiles: defaultContent.tiles.map((t) =>
        t.kind === 'countryside' ? { ...t, hexes: t.hexes.map((h) => ({ ...h, site: null })) } : t,
      ),
    }
    expect(tileSitesText(bare)).toContain(
      'Each Countryside tile brings no gathering node or spawn node.',
    )
  })

  it('spawning: a node range of 1 reads "1 hex" (row 70)', () => {
    const near = With((c) => ({ ...c, spawn: { ...c.spawn, nodeRange: 1 } }))
    expect(siteText('spawn-node', near, defaultContent)).toBe(
      'It gets 1 grunt at each Combat, if a player figure, a Barricade, a Tower or any hex of the Base tile is within 1 hex.',
    )
  })

  it('base site: with no Shop or Training upgrade, each sentence names the place plainly (Table 1, 6.8)', () => {
    expect(siteText('base', base, noUpgrades)).toBe(
      "The players defend it. Stand on the Base tile and play a Build card to buy upgrades. Once the Shop opens, buy cards there with currency, without playing a card. A Training upgrade opens the Training Ground's Skill draft.",
    )
  })

  it('base site: Shop I and Training I are found by tier, not by their place in the list', () => {
    const reversed = { ...defaultContent, upgrades: [...defaultContent.upgrades].reverse() }
    expect(siteText('base', base, reversed)).toBe(siteText('base', base, defaultContent))
    expect(siteText('base', base, reversed)).toContain('Shop I costs 4 materials.')
  })

  it('shop: with no Shop upgrade the Shop opens from the Base tile, and 1 offer reads "1 card offer" (6.8)', () => {
    expect(shopText(base, noUpgrades)).toMatch(
      /^Open the Shop from the Base tile with 3 card offers\. Pay for cards with currency, which /,
    )
    const one = With((c) => ({ ...c, shop: { offers: 1 } }))
    expect(shopText(one, defaultContent)).toContain('to open the Shop with 1 card offer. ')
  })

  it('training: with no Training upgrade the Training Ground opens from the Base tile (10.8)', () => {
    expect(trainingText(base, noUpgrades)).toMatch(
      /^Open the Training Ground from the Base tile: at the end of rounds 2, 4, 6 and so on,/,
    )
    expect(trainingClosedText(base, noUpgrades)).toMatch(
      /^The Training Ground opens from the Base tile\. Then, at the end of rounds 2, 4, 6 and so on,/,
    )
  })

  it('training: 1 starter Skill reads "1 starter Skill" (11.7)', () => {
    const lone = With((c) => ({ ...c, player: { ...c.player, starterSkills: ['strike'] } }))
    expect(trainingText(lone, defaultContent)).toContain(
      'goes in one of your 6 draft slots, beside your 1 starter Skill. With all 6 full,',
    )
  })

  it('next draft: a drafted flag off a draft round does not skip the due round (10.8, 11.6)', () => {
    expect(nextDraftText(base, 3, true)).toBe('Next Skill draft: at the end of round 4.')
  })

  describe('materials: the starter Gather example shows only when the deck has one Gather card', () => {
    const gather = defaultContent.cards.find((c) => c.id === 'starter-gather')!
    const withDeck = (extra: string) =>
      With((c) => ({
        ...c,
        deck: {
          ...c.deck,
          presets: c.deck.presets.map((p) => ({
            ...p,
            cards: [...p.cards, { card: extra, quantity: 1 }],
          })),
        },
      }))
    const noExample = 'to get its materials. Each node gives its materials once'

    it('two Gather cards with the same amount and other names: no example (6.7)', () => {
      expect(materialsText(withDeck('forage'), defaultContent)).toContain(noExample)
    })

    it('two Gather cards with the same name and other amounts: no example (6.7)', () => {
      const big = { ...gather, id: 'big-gather', top: { kind: 'gather' as const, amount: 3 } }
      const content = { ...defaultContent, cards: [...defaultContent.cards, big] }
      expect(materialsText(withDeck('big-gather'), content)).toContain(noExample)
    })

    it('the same Gather card listed twice still gives the example (6.7)', () => {
      expect(materialsText(withDeck('starter-gather'), defaultContent)).toContain(
        '(2 materials for the starter Gather card)',
      )
    })
  })

  it('Combat: an enemy with no enemy dice is left out of the dice line (Spec v2 9.6)', () => {
    const [grunt, elite] = defaultContent.enemies.enemies
    const still = {
      ...defaultContent,
      enemies: { enemies: [grunt!, { ...elite!, dice: 0 }] },
    }
    expect(combatText(base, 'engage', still)).toContain(
      'rolls its enemy dice. A grunt rolls 1. A Skill can hit',
    )
    const silent = {
      ...defaultContent,
      enemies: { enemies: [{ ...grunt!, dice: 0 }] },
    }
    expect(combatText(base, 'engage', silent)).toContain('rolls its enemy dice. A Skill can hit')
  })

  it('Combat: a starter card listed twice is named once on the Engage line (7.8)', () => {
    const twice = With((c) => ({
      ...c,
      deck: {
        ...c.deck,
        presets: c.deck.presets.map((p) => ({
          ...p,
          cards: [...p.cards, { card: 'starter-move', quantity: 1 }],
        })),
      },
    }))
    expect(combatText(twice, 'engage', defaultContent)).toMatch(
      /^Play a card's Engage option \(on Move and Gather\) to start/,
    )
  })

  describe('defenses that shoot', () => {
    const tower = defaultContent.defenses.find((d) => d.attack)!

    it('combat open: two shooters read "each Tower and each Cannon shoots" (7.6)', () => {
      const two = { defenses: [...defaultContent.defenses, { ...tower, name: 'Cannon' }] }
      expect(combatOpenText(two)).toBe(
        'First the enemies move, then the spawn nodes and elite spawn nodes spawn and each Tower and each Cannon shoots.',
      )
    })

    it('a shooter whose name starts with a capital vowel reads "an" (12.3)', () => {
      const content = { ...defaultContent, defenses: [{ ...tower, name: 'Outpost' }] }
      expect(defenseText(base, content)).toContain('When an Outpost defeats an enemy,')
    })
  })
})

describe('Skill effect text', () => {
  it('names what each effect changes: damage, guard, health, enemy hits (Table 3)', () => {
    expect(skillEffectText({ kind: 'heal', amount: 1 }, 'engage')).toBe('Heal 1 health')
    expect(skillEffectText({ kind: 'guard', amount: 2 }, 'engage')).toBe('Gain 2 guard')
  })
})

describe('player copy drops the serial comma', () => {
  /** A comma before the "or" that ends a list: "a Barricade, a Tower, or the base". */
  const SERIAL = /,[^,;:.()]*, or\b/

  it('no ruleText phrase writes ", or"; code comments are not shown', () => {
    const source = fs.readFileSync(new URL('./ruleText.ts', import.meta.url), 'utf-8')
    const code = source
      .split('\n')
      .filter((line) => !/^\s*(?:\/\/|\/\*\*?|\*)/.test(line))
      .filter((line) => SERIAL.test(line))
    expect(code).toEqual([])
    expect(siegeText(defaultContent)).not.toMatch(SERIAL)
    expect(cardStepText(base, 'engage')).not.toMatch(SERIAL)
  })

  it('catches a planted serial comma, not a comma before an "or" clause', () => {
    expect('a Barricade, a Tower, or the base').toMatch(SERIAL)
    expect('Engage (roll), another option, or discard it').toMatch(SERIAL)
    expect('Gather on a spent node, or off any node, still gives materials').not.toMatch(SERIAL)
  })

  it('no proposal label or about text, and no /config label, help or option, writes ", or"', () => {
    const proposals = defaultProposals
      .flatMap((p) => [p.label, p.about])
      .filter((text) => SERIAL.test(text))
    const meta = Object.values(defaultConfigMeta)
      .flatMap((e) => [e.label, e.help ?? '', e.empty ?? '', ...Object.values(e.options ?? {})])
      .filter((text) => SERIAL.test(text))
    expect([...proposals, ...meta]).toEqual([])
  })

  it('the /config deck preset, draft and Sundial days help end their "and" lists without a comma', () => {
    expect(defaultConfigMeta['deck.presets']?.help).toContain(
      'an id, a hand size and its starter cards',
    )
    expect(defaultConfigMeta['draft.everyNRounds']?.help).toContain('rounds 2, 4, 6 and so on.')
    expect(defaultConfigMeta['calendar.sundial.days']?.help).toContain(
      'grunts at each spawn node, elites at each elite spawn node, extra elites and a boon (Respite or Harvest).',
    )
    const lists = Object.values(defaultConfigMeta)
      .map((e) => e.help ?? '')
      .filter((text) => /\w+, \w+, and \w+\b/.test(text))
    expect(lists).toEqual([])
  })
})

describe('player copy speaks of the screen, not a tabletop', () => {
  /** Board-game phrasing that does not fit a game played on one screen. */
  const TABLETOP = /\bat the table\b|\bminiatures to place\b/i

  it('catches a planted tabletop phrase', () => {
    expect('when more players sit at the table').toMatch(TABLETOP)
    expect('so there are fewer miniatures to place').toMatch(TABLETOP)
    expect('so fewer enemies are on the map').not.toMatch(TABLETOP)
  })

  it('no proposal label or about text, and no /config label or help, talks of a table', () => {
    const proposals = defaultProposals
      .flatMap((p) => [p.label, p.about])
      .filter((text) => TABLETOP.test(text))
    const meta = Object.values(defaultConfigMeta)
      .flatMap((e) => [e.label, e.help ?? '', e.empty ?? '', ...Object.values(e.options ?? {})])
      .filter((text) => TABLETOP.test(text))
    expect([...proposals, ...meta]).toEqual([])
  })
})

describe('repairText', () => {
  it('says what a Repair option heals, as `repair` plays it (critique pass 45)', () => {
    expect(repairText()).toBe(
      "A card's Repair option gives the base that much health when you stand on the Base tile. Anywhere else it goes to the most damaged defense on or next to your hex. Nothing heals above full health.",
    )
  })
})

describe('shared rule lines', () => {
  it('say each statement in its own sentence, with no "; " join (critique pass 89)', () => {
    const anyHex = With((c) => ({ ...c, rulings: { ...c.rulings, gatherNeedsNode: false } }))
    const lines = [
      tileSitesText(defaultContent),
      spawnText(base),
      shopText(base, defaultContent),
      materialsText(base, defaultContent),
      materialsText(anyHex, defaultContent),
      repairText(),
      moveBlockText(base),
    ]
    for (const line of lines) expect(line).not.toContain('; ')
  })

  it('split the Skills draft, base-upgrade and Build levels lines into sentences (critique pass 92)', () => {
    const lines = [
      trainingText(base, defaultContent),
      baseText(base, defaultContent),
      buildLevelsText(base, defaultContent),
      defaultConfigMeta['rulings.buildLevels']?.help ?? '',
    ]
    for (const line of lines) expect(line).not.toContain(';')
    expect(trainingText(base, defaultContent)).toContain(
      'it replaces one of your drafted Skills. You choose which. The replaced Skill goes to the bottom of its supply',
    )
  })

  it('give the enemy-move help on /config as two sentences (critique pass 89)', () => {
    expect(defaultConfigMeta['combat.enemyMoveHexes']?.help).toMatch(
      /spawn\. It stops next to its target\.$/,
    )
  })
})
