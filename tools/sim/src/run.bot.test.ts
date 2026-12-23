import { defaultContent } from '@survival/content'
import { botChoice } from '@survival/bot'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EMPTY_TALLY, playRun } from './run.ts'

// playRun's own guards, with the bot swapped for one that throws or has no move.
vi.mock('@survival/bot', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@survival/bot')>()),
  botChoice: vi.fn(),
}))

const config = defaultContent.config
const bot = vi.mocked(botChoice)

afterEach(() => {
  bot.mockReset()
})

describe('playRun when the bot fails', () => {
  it('reports an Error thrown in Setup as cause "error" with its message, in round 1', () => {
    bot.mockImplementation(() => {
      throw new Error('no move')
    })
    const r = playRun(config, 1)
    expect([r.cause, r.error, r.endRound, r.actions]).toEqual(['error', 'no move', 1, 0])
    // Setup is not the start of a round: nothing is recorded before Prepare.
    expect([r.baseCurve, r.enemyCurve, r.levelCurve]).toEqual([[], [], []])
    expect(r.tally).toEqual(EMPTY_TALLY)
  })

  it('reports a thrown non-Error value as its string', () => {
    bot.mockImplementation(() => {
      throw 'bad seat'
    })
    expect(playRun(config, 1).error).toBe('bad seat')
  })

  it('stops at once, stalled, when the bot has no move', () => {
    bot.mockReturnValue(undefined)
    const r = playRun(config, 1)
    expect([r.cause, r.error, r.endRound, r.actions]).toEqual(['stalled', null, 1, 0])
    expect(bot).toHaveBeenCalledTimes(1)
  })
})
