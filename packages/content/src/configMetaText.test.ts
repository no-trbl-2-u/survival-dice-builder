import { describe, expect, it } from 'vitest'
import { defaultContent } from './content.ts'
import { defaultConfigMeta } from './configMeta.ts'
import { configRuleNote, knockoutText } from './ruleText.ts'
import type { ConfigMeta } from './schemas/configMeta.ts'

const RULE_WORD =
  '(?:draft slots?|Skills?|health|hex(?:es)?|dice|die|tiles?|rounds?|enem(?:y|ies)|materials?|cards?|damage|guard|moves?|players?|copies|offers?|levels?|XP|experience|seats?)'
const NUMBER =
  '(?:[1-9]\\d*|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|half|twice)'

/** A number (digits or a word) before a rule word: "2 to 4 players", "one round". */
const RULE_NUMBER = new RegExp(`\\b${NUMBER}(?:(?: to |-)${NUMBER})? ${RULE_WORD}\\b`, 'gi')

/** Build-process words a player cannot place: a spreadsheet row, a plan phase, a design draft. */
const BUILD_WORD = /\b(?:rows? \d+|phases? \d+|Combat v\d|core loop v\d|Spec v\d)\b/gi

/**
 * Option phrases that define the option itself (the engine's formula for it), not a config
 * value: a rule number there is the setting's meaning.
 */
const ALLOWED: Readonly<Record<string, readonly string[]>> = {
  'experience.levelPerEliteSpawn': ['1 level'],
  'spawn.perSeat': ['1 enemy', '2 players', '1-2 players'],
  'rulings.structureDamage': ['1 die'],
  'calendar.threatDice.faces': ['1 enemy'],
}

/** Every piece of player text in one entry: label, help, option phrases, and placeholder. */
const textsOf = (entry: ConfigMeta[string]) => [
  entry.label,
  entry.help ?? '',
  entry.empty ?? '',
  ...Object.values(entry.options ?? {}),
]

/** The rule numbers a metadata table writes by hand, minus the allowed option definitions. */
function ruleNumbersIn(meta: ConfigMeta): string[] {
  return Object.entries(meta).flatMap(([path, entry]) =>
    textsOf(entry)
      .flatMap((text) => text.match(RULE_NUMBER) ?? [])
      .filter((found) => !(ALLOWED[path] ?? []).includes(found))
      .map((found) => `${path}: "${found}"`),
  )
}

/** The build words a metadata table shows: in its text, and in its rules note as /config shows it. */
function buildWordsIn(meta: ConfigMeta): string[] {
  return Object.entries(meta).flatMap(([path, entry]) =>
    [...textsOf(entry), configRuleNote(entry.rule ?? '')]
      .flatMap((text) => text.match(BUILD_WORD) ?? [])
      .map((found) => `${path}: "${found}"`),
  )
}

describe('config.meta.json player text (standing rule 7)', () => {
  it('no label, help, option, or placeholder writes a rule number; ruleText builds it', () => {
    expect(ruleNumbersIn(defaultConfigMeta)).toEqual([])
  })

  it('every help text is written in sentences, with no semicolon (critique pass 94)', () => {
    const joined = Object.entries(defaultConfigMeta)
      .filter(([, entry]) => (entry.help ?? '').includes(';'))
      .map(([path]) => path)
    expect(joined).toEqual([])
  })

  it('no help or rules note shows a row, phase, or design-draft name', () => {
    expect(buildWordsIn(defaultConfigMeta)).toEqual([])
  })

  it('catches a planted rule number in digits or words, and a planted build word', () => {
    const planted: ConfigMeta = {
      'a.b': { label: 'A', help: 'Row 66: new tiles wait one round.', rule: 'Combat v3' },
      'a.c': { label: 'C', help: 'How 2 to 4 players take turns.', rule: '9.3, core loop v2' },
    }
    expect(ruleNumbersIn(planted)).toEqual(['a.b: "one round"', 'a.c: "2 to 4 players"'])
    expect(buildWordsIn(planted)).toEqual(['a.b: "Row 66"'])
  })
})

describe('config.meta.json marks the Spec v2 rule as the written one', () => {
  it('6.9: cost 1 is the written rule; the surcharge is the older rule', () => {
    const help = defaultConfigMeta['combat.moveCostNextToEnemy']?.help ?? ''
    expect(help).toContain('1 (default): no extra cost, as in the written rules.')
    expect(help).toContain('2: the older rule, kept for playtests.')
  })

  it('6.7: the forced reveal group is named for its one option, not an undefined "clock" (critique pass 56)', () => {
    expect(defaultConfigMeta.clock?.label).toBe('Forced reveal (experiment)')
    const labels = Object.values(defaultConfigMeta).map((entry) => entry?.label ?? '')
    expect(labels.filter((l) => /\bclock\b/i.test(l))).toEqual([])
  })

  it('14.4: the Knockout return health label says 2 = half in words (critique pass 68) and the help starts with the written default', () => {
    const entry = defaultConfigMeta['knockout.returnHealthDivisor']
    expect(entry?.label).toBe('Health on return (2 = half)')
    expect(entry?.label).not.toMatch(/part in/)
    expect(entry?.label).not.toMatch(/divisor/i)
    expect(entry?.help).toMatch(/^2 \(default\): .*half their maximum health, rounded up/)
    expect(entry?.help).toContain('comes back at the start of the next round with half')
    expect(entry?.help).not.toContain('next round start')
  })

  it('14.4: the Health on return help and the rule line write each share the same way, in words (critique pass 86)', () => {
    const help = defaultConfigMeta['knockout.returnHealthDivisor']?.help ?? ''
    const words = { 3: 'one third', 4: 'one quarter' } as const
    for (const [divisor, word] of Object.entries(words)) {
      const ruleLine = knockoutText({
        ...defaultContent.config,
        knockout: { ...defaultContent.config.knockout, returnHealthDivisor: Number(divisor) },
      })
      expect(help).toContain(`${divisor}: ${word}.`)
      expect(ruleLine).toContain(`with ${word} of their maximum health`)
      expect(ruleLine).not.toContain(`1/${divisor}`)
    }
  })

  it('7.5: the Enemy move help says up to, oldest first, before the spawns, and the stop next to the target', () => {
    const help = defaultConfigMeta['combat.enemyMoveHexes']?.help ?? ''
    expect(help).toMatch(/^The most hexes each enemy, oldest first, moves toward its target/)
    expect(help).toContain('before the spawn nodes and elite spawn nodes spawn')
    expect(help).toContain('stops next to its target')
  })

  it('11.7: the pool is the written rule; the supply is the older rule', () => {
    const entry = defaultConfigMeta['draft.unpicked']
    expect(entry?.options).toEqual({
      pool: 'Your pool (default, written rules)',
      supply: 'Back to the supply (older rule)',
    })
    expect(entry?.help).not.toContain('(the written rule)')
  })

  it('7.8: Engage is a card option, not a card', () => {
    const help = defaultConfigMeta['combat.model']?.help ?? ''
    expect(help).toContain("play a card's Engage option to roll from where you stand")
    const found = Object.entries(defaultConfigMeta)
      .filter(([, e]) => /\bplay Engage\b/i.test(e.help ?? ''))
      .map(([path]) => path)
    expect(found).toEqual([])
  })

  it('7.10: the siege step ends Combat under both models, not Engagements only', () => {
    const help = defaultConfigMeta['combat.model']?.help ?? ''
    expect(help).toMatch(
      /Exchanges \(older rule\): the older Combat, kept for playtests\. In both, enemies hit Barricades, Towers and the base in the siege step at the end of Combat\.$/,
    )
    expect(help).not.toMatch(/stand; enemies hit structures/)
  })

  it('9.3: help names Barricades, Towers and the base, never the undefined word "structure"', () => {
    const found = Object.entries(defaultConfigMeta)
      .filter(([, e]) => /\bstructures?\b/i.test(`${e?.label ?? ''} ${e?.help ?? ''}`))
      .map(([path]) => path)
    expect(found).toEqual([])
    expect(defaultConfigMeta['rulings.playerPullDistance']?.help ?? '').toContain(
      'turns from the nearest Barricade, Tower or base hex to the player',
    )
  })

  it('9.3: the Enemy target order help says it is for moving only, and gives the siege order', () => {
    const help = defaultConfigMeta['rulings.targetTieBreak']?.help ?? ''
    expect(help).toContain('This order is for moving only')
    expect(help).toContain('an enemy hits a Barricade first, then a Tower, then the base')
  })

  it('6.7: the two Gather helps name each other, and say when Gather off a node has no effect (critique pass 67)', () => {
    const offNode = defaultConfigMeta['gather.offNodeAmount']?.help ?? ''
    const needsNode = defaultConfigMeta['rulings.gatherNeedsNode']?.help ?? ''
    expect(defaultConfigMeta['rulings.gatherNeedsNode']?.label).toBe('Gather needs a node')
    expect(defaultConfigMeta['gather.offNodeAmount']?.label).toBe('Gather off a node')
    expect(offNode).toContain('Used only while the Gather needs a node field is ticked.')
    expect(needsNode).toContain('so Gather off a node has no effect')
  })

  it('6.7: the Gather needs a node help says what Gather off a node above 0 adds while ticked (critique pass 68)', () => {
    const needsNode = defaultConfigMeta['rulings.gatherNeedsNode']?.help ?? ''
    expect(needsNode).toContain(
      "Gather gives the card's materials only on an unspent gathering node with no enemy on it, and spends it.",
    )
    expect(needsNode).toContain(
      'If Gather off a node is above 0, Gather also gives that many materials on a spent node or off a node.',
    )
  })

  it('18.1: the Smallest deck help says when a starter card is returned, and from where (critique passes 64, 65)', () => {
    const help = defaultConfigMeta['deck.minimumSize']?.help ?? ''
    expect(defaultConfigMeta['options.boughtCards']?.label).toBe('Bought cards')
    expect(defaultConfigMeta['options.boughtCards']?.options?.['replace-starter']).toBe(
      'Replace a starter card',
    )
    expect(help).toContain(
      'Used only while the Bought cards field is set to "Replace a starter card".',
    )
    expect(help).not.toContain('while Bought cards is Replace')
    expect(help).toContain(
      'After each Shop buy, the player returns a starter card from their deck or discard pile',
    )
  })

  it('every option label writes the older-rule tag one way', () => {
    const labels = Object.values(defaultConfigMeta).flatMap((entry) =>
      Object.values(entry?.options ?? {}),
    )
    expect(labels.filter((label) => /\(older rules\)/.test(label))).toEqual([])
    expect(labels).toContain('Exchanges (older rule)')
  })
})

describe('config.meta.json names the baseline one way', () => {
  it('11.6: the Skills revealed help says what opens a Skill supply level', () => {
    const help = defaultConfigMeta['draft.reveal']?.help ?? ''
    expect(help).toContain('highest open level Skill supply')
    expect(help).toContain('Each Training upgrade opens the Skill supply of its level.')
  })

  it('no help says "the current rule" or promises later content with "until ..."', () => {
    const found = Object.entries(defaultConfigMeta).flatMap(([path, entry]) =>
      (entry.help?.match(/\bthe current rule\b|\buntil each\b|\buntil elites?\b/gi) ?? []).map(
        (word) => `${path}: "${word}"`,
      ),
    )
    expect(found).toEqual([])
  })

  it('an experiment that is off by default says so, as in the written rules', () => {
    expect(defaultConfigMeta['spawn.perSeat']?.help).toContain(
      'Not ticked (default): as in the written rules.',
    )
    expect(defaultConfigMeta['experience.eliteBonus']?.help).toContain(
      'Off (default): 0, as in the written rules.',
    )
  })
})

describe('config.meta.json says when things happen in plain words', () => {
  it('10.8: the draft help names the rounds, not a divisor', () => {
    const help = defaultConfigMeta['draft.everyNRounds']?.help ?? ''
    expect(help).toContain('every N rounds. At 2: rounds 2, 4, 6 and so on.')
    expect(help).not.toMatch(/2, 4 and 6\./)
    expect(help).not.toMatch(/divides/)
  })
})

describe('config.meta.json placeholders and help read as player text (critique pass 30)', () => {
  it('an optional limit reads "Off" when empty, as the toggle beside it does', () => {
    const empties = Object.values(defaultConfigMeta).flatMap((e) => (e.empty ? [e.empty] : []))
    expect(empties.length).toBeGreaterThan(0)
    for (const empty of empties) expect(empty[0]).toBe(empty[0]?.toUpperCase())
  })

  it('no help text writes a formula', () => {
    const formulas = Object.entries(defaultConfigMeta)
      .filter(([, e]) => /[+/=]|\(round\b/.test(e.help ?? ''))
      .map(([path]) => path)
    expect(formulas).toEqual([])
  })

  it('Table 4: the damage helps name the faces as the enemy die help does, and the target', () => {
    const faces = defaultConfigMeta['combat.engage.enemyDie']?.help ?? ''
    for (const [path, face] of [
      ['combat.engage.hitDamage', 'Hit'],
      ['combat.engage.specialDamage', 'Special'],
    ] as const) {
      expect(faces).toContain(face)
      expect(defaultConfigMeta[path]?.help).toBe(
        `A ${face} face deals this much damage to the player.`,
      )
    }
  })

  it('7.8: the defeated dice help names each choice as the list labels it, marker before the colon', () => {
    const entry = defaultConfigMeta['combat.engage.defeatedDice']
    const options = Object.values(entry?.options ?? {})
    const labels = options.map((o) => o.replace(/\s*\(.*\)$/, ''))
    expect(labels).toEqual(['Still hit', 'Cancelled'])
    for (const option of options) expect(entry?.help).toContain(`${option}: `)
    expect(entry?.help).not.toMatch(/^Hit:|\((default|experiment)\)\./)
  })

  it('7.8 step 7: the defeated dice field cites rule 7.8 and names Still hit as the written rule', () => {
    const entry = defaultConfigMeta['combat.engage.defeatedDice']
    expect(configRuleNote(entry?.rule ?? '')).toBe('Rule 7.8.')
    expect(entry?.help).toMatch(/^Still hit \(default\): [^.]*as in the written rules\./)
  })

  it('11.7: the unpicked Skills help names each choice as the list labels it', () => {
    const entry = defaultConfigMeta['draft.unpicked']
    const options = Object.values(entry?.options ?? {})
    const labels = options.map((o) => o.replace(/\s*\(.*\)$/, ''))
    expect(labels).toEqual(['Your pool', 'Back to the supply'])
    expect(entry?.help).toMatch(/^Your pool \(default, written rules\): /)
    for (const option of options) expect(entry?.help).toContain(`${option}: `)
    expect(entry?.help).not.toMatch(/^Pool\b|\. Supply:|\(the older rule/)
  })

  it('every list marks its default choice, as the Combat model list does', () => {
    const unmarked = Object.entries(defaultConfigMeta).flatMap(([path, entry]) => {
      if (!entry.options) return []
      const value = path
        .split('.')
        .reduce<unknown>((at, key) => (at as Record<string, unknown>)?.[key], defaultContent.config)
      const label = entry.options[String(value)]
      return label && /\(default\b/.test(label) ? [] : [`${path}: ${String(value)}`]
    })
    expect(unmarked).toEqual([])
    expect(defaultConfigMeta['rulings.blockedPathRule']?.options).toEqual({
      'next-target': 'Move toward the next nearest target (default)',
      wait: 'Wait where it is',
    })
  })

  it('every tick box and optional limit names its default in its help, as the lists do', () => {
    const unmarked = Object.entries(defaultConfigMeta).flatMap(([path, entry]) => {
      const value = path
        .split('.')
        .reduce<unknown>((at, key) => (at as Record<string, unknown>)?.[key], defaultContent.config)
      if (typeof value !== 'boolean' && value !== null) return []
      return /\(default\)/.test(entry.help ?? '') ? [] : [`${path}: ${String(value)}`]
    })
    expect(unmarked).toEqual([])
    expect(defaultConfigMeta['options.maxLevel']?.help).toBe(
      'The highest level the players can reach. Off (default): no maximum, as in the written rules.',
    )
  })

  it('a tick box names its unticked default "Not ticked", as the box shows no "Off" (critique pass 35)', () => {
    const offBoxes = Object.entries(defaultConfigMeta).flatMap(([path, entry]) => {
      const value = path
        .split('.')
        .reduce<unknown>((at, key) => (at as Record<string, unknown>)?.[key], defaultContent.config)
      return typeof value === 'boolean' && /\bOff \(default\)/.test(entry.help ?? '') ? [path] : []
    })
    expect(offBoxes).toEqual([])
    expect(defaultConfigMeta['rulings.tileRotation']?.help).toBe(
      'When ticked, the player may rotate a revealed tile. Not ticked (default): as in the written rules.',
    )
  })

  it('the Event Calendar help says what Respite and Harvest do (critique pass 46)', () => {
    const help = defaultConfigMeta['calendar.system']?.help ?? ''
    expect(help).toContain(
      'Respite: each player who is not knocked out heals and the base is repaired.',
    )
    expect(help).toContain('Harvest: every spent gathering node works again.')
  })

  it('the Event Calendar help capitalises threat die faces and Sundial days (critique pass 47)', () => {
    const help = defaultConfigMeta['calendar.system']?.help ?? ''
    expect(help).toContain('roll dice whose faces are Raid, Elite, Calm and Boon,')
    expect(help).toContain('among them Dawn (no enemies), Harvest, Feast and Blood Moon.')
    expect(help).not.toMatch(/\b(raids|calm days|boons|calm dawn|harvest and feast)\b/)
  })

  it('the Event Calendar help says a Sundial lap leaves 0-enemy counts at 0, as the lap help does (critique pass 77)', () => {
    const help = defaultConfigMeta['calendar.system']?.help ?? ''
    expect(help).toContain(
      'Each lap adds 1 to every grunt or elite count above 0, so Dawn stays empty.',
    )
    expect(help).not.toContain('each lap makes every day harder')
    expect(defaultConfigMeta['calendar.sundial.eraEvery']?.help).toContain(
      'rises by 1, unless it is 0.',
    )
  })

  it('the Sundial lap help says a lap counts rounds apart from the ring of days (critique pass 86)', () => {
    const help = defaultConfigMeta['calendar.sundial.eraEvery']?.help ?? ''
    const sundial = defaultContent.config.calendar?.sundial
    expect(help).toContain('The lap counts rounds on its own, apart from the ring of days:')
    expect(help).toContain(
      `${sundial?.eraEvery} (default) is one trip round the ring of ${sundial?.days.length} days`,
    )
  })

  it('the Event Calendar help names Notoriety ladder and the fields that set each step (critique passes 47, 55)', () => {
    const help = defaultConfigMeta['calendar.system']?.help ?? ''
    expect(help).toContain('Notoriety ladder: Notoriety climbs 1 rung every so many rounds')
    expect(help).toContain('(set in "Notoriety climbs every")')
    expect(help).toContain('(set in "Add a threat die every")')
    expect(help).not.toMatch(/ every sets\b/)
    expect(help).toContain('1 rung at each new milestone')
    expect(help).not.toContain('every few rounds')
    expect(help).not.toMatch(/Notoriety:/)
    expect(defaultConfigMeta['calendar.notoriety.rungEvery']?.label).toBe('Notoriety climbs every')
    expect(defaultConfigMeta['calendar.threatDice.addDieEvery']?.label).toBe(
      'Add a threat die every',
    )
  })

  it('the Notoriety helps say Notoriety climbs, as the label does, not "the threat" (critique pass 82)', () => {
    expect(defaultConfigMeta['calendar.notoriety.rungEvery']?.help).toMatch(
      /^Notoriety climbs 1 rung every this many rounds\./,
    )
    expect(defaultConfigMeta['calendar.system']?.help).not.toMatch(/threat climbs/i)
    expect(defaultConfigMeta['calendar.notoriety.rungEvery']?.help).not.toMatch(/threat climbs/i)
  })

  it('the Raid face says each Raid is the whole spawn count, with its elite (critique pass 46)', () => {
    const help = defaultConfigMeta['calendar.threatDice.faces']?.help ?? ''
    expect(help).toContain('each spawn node spawns 1 grunt per Raid')
    expect(help).toContain('any Raid also brings 1 elite at each elite spawn node')
    expect(help).toContain('With no Raid, no spawn node or elite spawn node spawns.')
    expect(help).not.toContain('another enemy')
  })

  it('the Raid face says grunt and names both node kinds for a day with no Raid (critique pass 81)', () => {
    const help = defaultConfigMeta['calendar.threatDice.faces']?.help ?? ''
    expect(help).not.toContain('1 enemy per Raid')
    expect(help).not.toContain('the spawn nodes spawn nothing')
  })

  it('the rungs per extra enemy help names the extra elite too (critique pass 77)', () => {
    const help = defaultConfigMeta['calendar.notoriety.rungsPerGrunt']?.help ?? ''
    expect(help).toContain('Each spawn node spawns 1 more grunt')
    expect(help).toContain('each elite spawn node 1 more elite')
    expect(help).toContain('for every this many rungs')
  })

  it('the Spawn ramp and Spawn range helps name elite spawn nodes too (critique passes 79, 80)', () => {
    const ramp = defaultConfigMeta['spawn.rampEvery']?.help ?? ''
    expect(ramp).toContain(
      'Each spawn node spawns 1 more grunt, and each elite spawn node 1 more elite, every this many rounds.',
    )
    expect(ramp).not.toContain('1 more enemy')
    expect(defaultConfigMeta['spawn.nodeRange']?.help ?? '').toContain(
      'A spawn node or elite spawn node spawns only when',
    )
  })

  it('Spawns scale with players, New tile waits and the calendar Off text name elite spawn nodes too (critique pass 80)', () => {
    expect(defaultConfigMeta['spawn.perSeat']?.help ?? '').toContain(
      'each spawn node and elite spawn node spawns 1 enemy per 2 players',
    )
    expect(defaultConfigMeta['spawn.perSeat']?.help ?? '').toContain(
      "With an Event Calendar on, the calendar's count for each spawn node and elite spawn node is multiplied by this (1 for 1-2 players, 2 for 3-4, 3 for 5-6). The extra elite nearest the base is not.",
    )
    // critique pass 82: no "calendar day" (only the Sundial has days), no unnamed "that number"
    expect(defaultConfigMeta['spawn.perSeat']?.help ?? '').not.toContain('calendar day')
    expect(defaultConfigMeta['spawn.perSeat']?.help ?? '').not.toContain('that number')
    expect(defaultConfigMeta['spawn.newTileDelay']?.help ?? '').toContain(
      'before its spawn nodes and elite spawn nodes spawn.',
    )
    expect(defaultConfigMeta['calendar.system']?.help ?? '').toContain(
      'Off (default): every spawn node and elite spawn node spawns at each Combat',
    )
  })

  it('the Threat dice Elite face and nearest-base elite helps name elite spawn nodes too (critique pass 80)', () => {
    expect(defaultConfigMeta['calendar.threatDice.faces']?.help ?? '').toContain(
      'Elite (an elite at the spawn node or elite spawn node nearest the base)',
    )
    expect(defaultConfigMeta['calendar.notoriety.eliteEveryRungs']?.help).toBe(
      'Each time Notoriety climbs this many rungs, 1 elite comes at the spawn node or elite spawn node nearest the base.',
    )
  })

  it('the Notoriety elite label reads as a phrase (critique pass 81)', () => {
    expect(defaultConfigMeta['calendar.notoriety.eliteEveryRungs']?.label).toBe(
      'Rungs per elite near the base',
    )
  })

  it('the Spawn ramp help says an Event Calendar replaces it with its own settings (critique passes 79, 81)', () => {
    expect(defaultConfigMeta['spawn.rampEvery']?.help ?? '').toContain(
      "Not used while an Event Calendar is on. The calendar's own settings set how spawns grow.",
    )
  })

  it('the Spawn pressure section says an Event Calendar replaces only the ramp, with quoted field labels (critique passes 80, 81)', () => {
    expect(defaultConfigMeta['spawn']?.help).toBe(
      'An Event Calendar replaces only "Spawn ramp every". "New tile waits", "Spawns scale with players" and "Spawn range" still apply.',
    )
  })

  it('the Forced reveal every help says an empty tile deck reveals nothing (critique pass 79)', () => {
    expect(defaultConfigMeta['clock.forcedRevealEvery']?.help ?? '').toContain(
      'if no tile was revealed in this many rounds and the tile deck is not empty, the top tile',
    )
  })

  it('the Build levels help names the Build numeral, not the card level (critique pass 46)', () => {
    const help = defaultConfigMeta['rulings.buildLevels']?.help ?? ''
    expect(help).toContain(
      'only up to its Build level, the numeral after Build on the card in play (not the card level). The starter Build card is Build I,',
    )
    expect(help).not.toContain('its own level')
  })

  it('the Build levels help gates upgrades only, as no defense has a tier (critique pass 63)', () => {
    const help = defaultConfigMeta['rulings.buildLevels']?.help ?? ''
    expect(defaultContent.defenses.every((d) => d.level <= 1)).toBe(true)
    expect(help).not.toContain('defenses')
  })

  it('no help opens on a bare unit noun with no main verb (critique pass 68)', () => {
    const verbless = Object.entries(defaultConfigMeta)
      .map(([key, entry]) => ({ key, help: entry?.help ?? '' }))
      .filter(({ help }) => /^(Movement|Materials|Damage|Health) (a|an|the) /.test(help))
    expect(verbless).toEqual([])
    expect(defaultConfigMeta['combat.moveCostNextToEnemy']?.help).toMatch(
      /^A Move pays this much movement to enter a hex next to an enemy\./,
    )
    expect(defaultConfigMeta['tiles.revealMoveCost']?.help).toMatch(
      /^A step off the map edge costs this much movement\./,
    )
    expect(defaultConfigMeta['gather.offNodeAmount']?.help).toMatch(
      /^A Gather gives this many materials on a spent node or off any node\./,
    )
  })

  it('the count helps open on a full sentence that says "this many" or "this much"', () => {
    const keys = [
      'player.startingDice',
      'experience.firstStep',
      'experience.eliteBonus',
      'spawn.newTileDelay',
      'calendar.sundial.eraEvery',
      'calendar.threatDice.startDice',
      'shop.offers',
      'draft.reveal',
      'draft.keep',
      'supplies.copiesPerCard',
      'supplies.copiesPerSkill',
      'milestones.upgradesBought',
      'milestones.tilesRevealed',
    ]
    const missing = keys.filter((key) => {
      const first = (defaultConfigMeta[key]?.help ?? '').split('. ')[0] ?? ''
      return !/\bthis (many|much)\b/.test(first)
    })
    expect(missing).toEqual([])
    expect(defaultConfigMeta['player.startingDice']?.help).toBe(
      'Each player has this many action dice at level 1.',
    )
  })
})

describe('Player counts past the written rules (rule 1.5, critique pass 86)', () => {
  it('Most players names the written default, and the spawn scaling help counts 5-6 players', () => {
    const max = defaultContent.config.players.max
    expect(defaultConfigMeta['players.max']?.help).toContain(
      `${max} (default): as in the written rules, which are for 1 to ${max}.`,
    )
    expect(defaultConfigMeta['players.max']?.range?.[1]).toBeGreaterThan(max)
    const help = defaultConfigMeta['spawn.perSeat']?.help ?? ''
    expect(help.split('(1 for 1-2 players, 2 for 3-4, 3 for 5-6)').length - 1).toBe(2)
  })
})

describe('Map tiles group (rule 2.2, critique pass 79)', () => {
  it('has no tile count fields and says the Tile sheet fixes the counts', () => {
    expect(defaultConfigMeta['tiles.countryside']).toBeUndefined()
    expect(defaultConfigMeta['tiles.core']).toBeUndefined()
    expect(defaultConfigMeta['tiles']?.help).toBe(
      'The map starts with the Base tile alone. The tile deck is every Countryside tile, shuffled, on top of every Core tile, shuffled. The tiles and their counts are the ones on the Tile sheet. They are fixed in this build and have no field here.',
    )
  })
})
