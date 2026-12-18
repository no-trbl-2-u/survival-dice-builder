import { defaultContent, type GameConfig } from '@survival/content'
import { describe, expect, it } from 'vitest'
import { createGame } from '../api/createGame.ts'
import { enemyDef } from '../state/helpers.ts'
import type { GameState } from '../state/types.ts'
import { gainForDefeat, levelForEliteSpawn } from './experience.ts'

const config = defaultContent.config

/** A one-player game under `experience` settings layered on the defaults. */
const withExperience = (experience: Partial<GameConfig['experience']>): GameState =>
  createGame({ ...config, experience: { ...config.experience, ...experience } }, 7)

describe('levelForEliteSpawn (row 17)', () => {
  it('row 17 the level an elite spawn gives is reached under rule "row 17"', () => {
    const game = withExperience({ levelPerEliteSpawn: true })
    const [s, events] = levelForEliteSpawn(game)
    expect(s.level).toBe(game.level + 1)
    const reached = events.find((e) => e.type === 'levelReached')
    // The tag is checked as a value: the /play log scan reads `rule: '...'` literals as engine tags.
    expect([reached?.rule, reached?.type === 'levelReached' && reached.level]).toEqual([
      'row 17',
      game.level + 1,
    ])
  })
})

describe('gainForDefeat (8.1, row 17, Table 5)', () => {
  it('row 17 the experience event reports the elite bonus with the elite experience', () => {
    const game = withExperience({ eliteBonus: 2 })
    const elite = enemyDef(game, 'elite')
    const [s, events] = gainForDefeat(game, 'elite', game.players[0]!.id)
    expect(s.experience).toBe(game.experience + elite.experience + 2)
    expect(events[0]).toEqual({
      type: 'experienceGained',
      rule: '8.1',
      amount: elite.experience + 2,
      experience: game.experience + elite.experience + 2,
    })
  })

  it('Table 5 each elite defeat adds 1 to the elites defeated so far', () => {
    const game = createGame(config, 7)
    const one: GameState = { ...game, progress: { ...game.progress, elitesDefeated: 1 } }
    const [s] = gainForDefeat(one, 'elite', game.players[0]!.id)
    expect(s.progress.elitesDefeated).toBe(2)
  })
})
