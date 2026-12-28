import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** A recording stand-in for the Web Audio API: notes are oscillators started at a time. */
function fakeAudio(state: 'running' | 'suspended' = 'running') {
  type Call = readonly [string, number, number]
  const log = {
    contexts: 0,
    resumed: 0,
    starts: [] as number[],
    stops: [] as number[],
    waves: [] as string[],
    pitch: [] as Call[],
    volume: [] as Call[],
    heard: 0,
  }
  const param = (calls: Call[]) => ({
    setValueAtTime: (v: number, at: number) => calls.push(['set', v, at]),
    exponentialRampToValueAtTime: (v: number, at: number) => calls.push(['ramp', v, at]),
  })
  const destination = {}
  class FakeContext {
    state = state
    currentTime = 10
    destination = destination
    constructor() {
      log.contexts += 1
    }
    resume() {
      log.resumed += 1
      return Promise.resolve()
    }
    createGain() {
      return {
        gain: param(log.volume),
        connect: (to: unknown) => {
          if (to === destination) log.heard += 1
          return to
        },
      }
    }
    createOscillator() {
      const osc = {
        type: '',
        frequency: param(log.pitch),
        connect: (to: unknown) => to,
        start: (at: number) => {
          log.starts.push(at)
          log.waves.push(osc.type)
        },
        stop: (at: number) => log.stops.push(at),
      }
      return osc
    }
  }
  return { log, FakeContext }
}

/** A fresh copy of the module, so its shared audio context starts empty. */
async function loadSound() {
  vi.resetModules()
  return import('./sound.ts')
}

describe('sound play', () => {
  beforeEach(() => vi.unstubAllGlobals())
  afterEach(() => vi.unstubAllGlobals())

  it('does nothing without Web Audio', async () => {
    vi.stubGlobal('AudioContext', undefined)
    const { play } = await loadSound()
    expect(() => play(['roll', 'hit'])).not.toThrow()
  })

  it('makes no audio context for an empty cue list', async () => {
    const { log, FakeContext } = fakeAudio()
    vi.stubGlobal('AudioContext', FakeContext)
    const { play } = await loadSound()
    play([])
    expect(log.contexts).toBe(0)
  })

  it('plays 1 oscillator per note, each cue 0.05 s after the one before', async () => {
    const { log, FakeContext } = fakeAudio()
    vi.stubGlobal('AudioContext', FakeContext)
    const { play, VOICES } = await loadSound()
    play(['card', 'build'])
    expect(log.starts).toHaveLength(VOICES.card.length + VOICES.build.length)
    expect(log.starts[0]).toBeCloseTo(10)
    expect(log.starts[1]).toBeCloseTo(10.05)
    expect(log.starts[2]).toBeCloseTo(10 + 0.08 + 0.05)
    expect(log.waves).toEqual(['triangle', 'triangle', 'triangle'])
    expect(log.resumed).toBe(0)
  })

  it('resumes a suspended context and keeps 1 context across calls', async () => {
    const { log, FakeContext } = fakeAudio('suspended')
    vi.stubGlobal('AudioContext', FakeContext)
    const { play } = await loadSound()
    play(['hit'])
    play(['hurt'])
    expect(log.contexts).toBe(1)
    expect(log.resumed).toBe(2)
  })

  it('sweeps each note from its start pitch to its end pitch over its length', async () => {
    const { log, FakeContext } = fakeAudio()
    vi.stubGlobal('AudioContext', FakeContext)
    const { play } = await loadSound()
    play(['hit'])
    expect(log.pitch).toEqual([
      ['set', 300, 10],
      ['ramp', 120, expect.closeTo(10.1)],
    ])
  })

  it('starts each note at volume 0.12 and fades it out over its length', async () => {
    const { log, FakeContext } = fakeAudio()
    vi.stubGlobal('AudioContext', FakeContext)
    const { play } = await loadSound()
    play(['hurt'])
    expect(log.volume).toEqual([
      ['set', 0.12, 10],
      ['ramp', 0.0001, expect.closeTo(10.18)],
    ])
  })

  it('stops each note 0.02 s after its fade and routes it to the speakers', async () => {
    const { log, FakeContext } = fakeAudio()
    vi.stubGlobal('AudioContext', FakeContext)
    const { play, VOICES } = await loadSound()
    play(['defeat'])
    expect(log.stops).toHaveLength(2)
    expect(log.stops[0]).toBeCloseTo(10 + 0.1 + 0.02)
    expect(log.stops[1]).toBeCloseTo(10 + 0.1 + 0.15 + 0.02)
    expect(log.heard).toBe(VOICES.defeat.length)
  })
})
