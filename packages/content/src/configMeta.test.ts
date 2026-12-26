import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { defaultContent } from './content.ts'
import { configMetaPaths, configMetaProblems, defaultConfigMeta, metaFor } from './configMeta.ts'
import { parseSpec } from './rulesAsPlayed.ts'
import { ConfigMetaEntrySchema } from './schemas/configMeta.ts'
import { milestoneIds, milestoneLabel, ruleLineFor } from './ruleText.ts'

describe('config metadata (rule 18.1)', () => {
  it('every config path has an entry, every field has help and a rule, every option a phrase', () => {
    expect(configMetaProblems(defaultConfigMeta, defaultContent.config)).toEqual([])
  })

  it('an Apply line phrase must hold {value} (critique pass 90)', () => {
    const entry = { label: 'Forced reveal every' }
    expect(
      ConfigMetaEntrySchema.safeParse({ ...entry, sets: 'Forced reveal to every {value} rounds' })
        .success,
    ).toBe(true)
    expect(
      ConfigMetaEntrySchema.safeParse({ ...entry, sets: 'Forced reveal to every 3 rounds' })
        .success,
    ).toBe(false)
  })

  it('reports a missing entry, an unknown path, a field without help, and a missing phrase', () => {
    const refill = defaultConfigMeta['rulings.shopRefill']
    const rolls = defaultConfigMeta['combat.maxRolls']
    const offers = defaultConfigMeta['shop.offers']
    const fired = defaultConfigMeta['milestones.skillFired']
    const rest = Object.fromEntries(
      Object.entries(defaultConfigMeta).filter(([path]) => path !== 'player.maxHealth'),
    )
    const broken = {
      ...rest,
      'combat.maxRolls': { label: rolls!.label, range: rolls!.range },
      'rulings.shopRefill': { ...refill!, options: { immediate: 'At once' } },
      'shop.offers': { ...offers!, range: [4, 4] as [number, number] },
      'milestones.skillFired': { ...fired!, source: undefined },
      'player.speed': { label: 'Speed', help: 'Not a field.', rule: '1' },
    }
    expect(configMetaProblems(broken, defaultContent.config)).toEqual([
      'player.maxHealth: no entry',
      'combat.maxRolls: no help or rule',
      'player.speed: not a config path',
      'player.maxHealth: no slider range',
      'shop.offers: slider range is empty',
      'milestones.skillFired: no source for its choices',
      'rulings.shopRefill: no phrase for "end-of-turn"',
    ])
  })

  it('checks fields behind a default, a null option, or a list, and help and rule each', () => {
    const entry = (path: string) => defaultConfigMeta[path]!
    const broken = {
      ...defaultConfigMeta,
      'clock.forcedRevealEvery': { ...entry('clock.forcedRevealEvery'), range: undefined },
      'combat.engage.hitDamage': { ...entry('combat.engage.hitDamage'), range: undefined },
      'player.starterSkills': { ...entry('player.starterSkills'), source: undefined },
      'combat.model': { ...entry('combat.model'), options: { engage: 'Engagements' } },
      miniatureLimit: { ...entry('miniatureLimit'), rule: undefined },
      'experience.firstStep': { ...entry('experience.firstStep'), help: undefined },
    }
    expect(configMetaProblems(broken, defaultContent.config).sort()).toEqual(
      [
        'clock.forcedRevealEvery: no slider range',
        'combat.engage.hitDamage: no slider range',
        'player.starterSkills: no source for its choices',
        'combat.model: no phrase for "exchange"',
        'miniatureLimit: no help or rule',
        'experience.firstStep: no help or rule',
      ].sort(),
    )
  })

  it('names the roll limit for engagements, as Spec v2 7.8 step 3 does', () => {
    expect(defaultConfigMeta['combat.maxRolls']).toMatchObject({
      label: 'Rolls per engagement',
      rule: '7.8 step 3',
    })
  })

  it('lists groups and fields; a list is a field', () => {
    const paths = configMetaPaths(defaultContent.config)
    expect(paths).toContainEqual({ path: 'rulings', group: true })
    expect(paths).toContainEqual({ path: 'deck.presets', group: false })
    expect(paths.some((p) => p.path.startsWith('deck.presets.'))).toBe(false)
  })

  it('marks the fields the engine does not read yet, and no others', () => {
    const unused = Object.entries(defaultConfigMeta)
      .filter(([, entry]) => entry.unused)
      .map(([path]) => path)
    expect(unused).toEqual([
      'combat.exchangeRange',
      'draft.keep',
      'rulings.enemiesPerHex',
      'rulings.tileRotation',
      'rulings.shopRefill',
      'rulings.healTargets',
      'rulings.eliteReplacement',
    ])
  })

  it('no field cites a section Spec v2 deleted (9.2 and 10.1 moved to 7.3 and 6.7)', () => {
    const specMd = fs.readFileSync(
      new URL('../../../spec/01-spec-v2-rules.md', import.meta.url),
      'utf-8',
    )
    const deleted = new Set(
      parseSpec(specMd)
        .rules.filter((r) => /^Deleted in Spec v2/.test(r.text))
        .map((r) => r.id),
    )
    expect(deleted).toContain('9.2')
    const cites = Object.entries(defaultConfigMeta).flatMap(([path, entry]) =>
      (entry.rule?.match(/\b\d+\.\d+\b/g) ?? []).map((id) => `${path}: ${id}`),
    )
    expect(cites.filter((c) => deleted.has(c.split(': ')[1] ?? ''))).toEqual([])
  })

  it('the Skills kept help says the engine keeps only the picked Skill (11.7)', () => {
    const entry = defaultConfigMeta['draft.keep']
    expect(entry?.unused).toBe(true)
    expect(entry?.help).toBe(
      'Each player keeps this many Skills from a draft. Under every setting, the engine keeps the Skill the player picks and no other.',
    )
  })

  it('the exchange range help names the older rules and the written 7.9 (no range)', () => {
    const entry = defaultConfigMeta['combat.exchangeRange']
    expect(entry?.rule).toBe('7.9')
    expect(entry?.help).toMatch(/^The older rules: /)
    expect(entry?.help).toContain('when no enemy is next to you, no enemy dice roll')
  })

  it('the exchange range is retired: no Combat model reads it, and its help says so', () => {
    const entry = defaultConfigMeta['combat.exchangeRange']
    expect(entry?.unused).toBe('retired')
    expect(entry?.help).toMatch(
      /The Exchanges Combat in this build does not use this range either\.$/,
    )
    const retired = Object.entries(defaultConfigMeta)
      .filter(([, e]) => e.unused === 'retired')
      .map(([path]) => path)
    expect(retired).toEqual(['combat.exchangeRange'])
  })

  it('/config names every milestone: in a field line, or in the Milestones note (17)', () => {
    const config = defaultContent.config
    const shown = [
      defaultConfigMeta.milestones?.help ?? '',
      ...configMetaPaths(config)
        .filter((p) => p.path.startsWith('milestones.'))
        .map((p) => ruleLineFor(p.path, config, defaultContent) ?? ''),
    ].join(' ')
    for (const id of milestoneIds(config.milestones))
      expect(shown).toContain(milestoneLabel(id, config.milestones, defaultContent))
    expect(defaultConfigMeta.milestones?.help).toContain('Defeat an elite')
  })

  it('the miniature limit help states the phase 21 rule', () => {
    expect(defaultConfigMeta['miniatureLimit']?.help).toMatch(/new grunt or elite/)
  })

  it('the Combat model names its choices plainly and describes each once', () => {
    const model = defaultConfigMeta['combat.model']
    expect(model?.options).toEqual({
      engage: 'Engagements (default)',
      exchange: 'Exchanges (older rule)',
    })
    expect(model?.help).not.toMatch(/Spec v\d|Combat v3/)
    expect(model?.help?.match(/Engagements/g)).toHaveLength(1)
  })

  it('a path inside a list gets the entry of the list', () => {
    expect(metaFor(['deck', 'presets', 0, 'cards'])?.path).toBe('deck.presets')
    expect(metaFor('combat.moveCostNextToEnemy')?.entry.rule).toBe('6.9')
    expect(metaFor('nothing.here')).toBeNull()
    expect(metaFor('miniatureLimit')?.path).toBe('miniatureLimit')
  })
})
