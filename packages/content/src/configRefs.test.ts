import { describe, expect, it } from 'vitest'
import { defaultContent } from './content.ts'
import { configReferenceProblems } from './configRefs.ts'
import type { GameConfig } from './schemas/config.ts'

const base = defaultContent.config
const check = (config: GameConfig) =>
  configReferenceProblems(config, defaultContent).map((p) => `${p.path.join('.')}: ${p.message}`)

describe('config references (rules 1.5, 4.10, 11.9, 18.1)', () => {
  it('the default config has none', () => {
    expect(check(base)).toEqual([])
  })

  it('names a starter Skill or milestone Skill that does not exist', () => {
    expect(
      check({
        ...base,
        player: { ...base.player, starterSkills: ['strike', 'fireball'] },
        milestones: { ...base.milestones, skillFired: 'nope' },
      }),
    ).toEqual([
      'player.starterSkills.1: unknown Skill "fireball" (not in skills.json)',
      'milestones.skillFired: unknown Skill "nope" (not in skills.json)',
    ])
  })

  it('names a deck preset or card that does not exist, and a duplicate preset id', () => {
    const [first, ...rest] = base.deck.presets
    const presets = [
      { ...first!, cards: [{ card: 'starter-moov', quantity: 4 }] },
      { ...first!, cards: first!.cards },
      ...rest,
    ]
    expect(check({ ...base, deck: { ...base.deck, preset: 'deck-10-hand-6', presets } })).toEqual([
      'deck.presets.0.cards.0.card: unknown card "starter-moov" (not in cards.json)',
      `deck.presets.1.id: duplicate preset id "${first!.id}"`,
      'deck.preset: no preset with id "deck-10-hand-6"',
    ])
  })

  it('2.2: has no tile count to check; a tile set without exactly 1 Base tile is the only tile problem', () => {
    expect(Object.keys(base.tiles)).toEqual(['revealMoveCost'])
    const twoBases = [...defaultContent.tiles, defaultContent.tiles.find((t) => t.kind === 'base')!]
    expect(
      configReferenceProblems(base, { ...defaultContent, tiles: twoBases }).map(
        (p) => `${p.file}: ${p.message}`,
      ),
    ).toEqual(['tiles.json: config needs exactly 1 base tile; the tile set has 2'])
  })

  it('names a smallest value above its largest', () => {
    expect(
      check({
        ...base,
        players: { min: 3, max: 2 },
        draft: { ...base.draft, reveal: 2, keep: 3 },
      }),
    ).toEqual([
      'players.min: fewest players (3) is more than most players (2)',
      'draft.keep: keeps 3 of only 2 revealed Skills',
    ])
  })

  it('takes a smallest value equal to its largest', () => {
    expect(
      check({
        ...base,
        players: { min: 2, max: 2 },
        draft: { ...base.draft, reveal: 3, keep: 3 },
      }),
    ).toEqual([])
  })
})
