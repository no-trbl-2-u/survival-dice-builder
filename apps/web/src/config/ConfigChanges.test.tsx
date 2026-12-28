import { applyProposal, defaultContent, defaultProposals } from '@survival/content'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ConfigChanges, fieldValue, shortValue } from './ConfigChanges.tsx'

const config = defaultContent.config

afterEach(cleanup)

describe('ConfigChanges', () => {
  it('says when the standard rules are in play', () => {
    render(<ConfigChanges config={config} changes={[]} />)
    expect(screen.getByText('Playing with the standard rules.')).toBeTruthy()
  })

  it('opens each line with "New runs use" on /config, where nothing is played (critique pass 88)', () => {
    const [reveal] = defaultProposals
    if (!reveal) throw new Error('no proposals')
    render(<ConfigChanges config={config} changes={[]} lead="New runs use" />)
    expect(screen.getByText('New runs use the standard rules.')).toBeTruthy()
    expect(screen.getByTestId('config-changes').textContent).not.toContain('Playing with')
    cleanup()
    const changed = applyProposal(config, reveal)
    render(
      <ConfigChanges
        config={changed}
        changes={['clock.forcedRevealEvery', 'miniatureLimit']}
        lead="New runs use"
      />,
    )
    expect(screen.getByTestId('config-proposals').textContent).toBe(
      `New runs use the proposal: ${reveal.label}.`,
    )
    expect(screen.getByTestId('config-changes').textContent).toContain(
      'New runs use 2 changes from the standard rules:',
    )
  })

  it('lists each changed field by label and value, with a review link', () => {
    const changed = { ...config, miniatureLimit: 12 }
    render(<ConfigChanges config={changed} changes={['miniatureLimit']} reviewHref="/config" />)
    expect(screen.getByTestId('config-changes').textContent).toMatch(
      /Playing with 1 change from the standard rules/,
    )
    expect(screen.getByRole('listitem').textContent).toMatch(/: 12$/)
    expect(screen.getByRole('link', { name: 'review or reset' }).getAttribute('href')).toBe(
      '/config',
    )
  })

  it('names the proposals the config carries, linked to their rows (phase 39)', () => {
    const [reveal, ramp] = defaultProposals
    if (!reveal || !ramp) throw new Error('no proposals')
    const both = applyProposal(applyProposal(config, reveal), ramp)
    render(<ConfigChanges config={both} changes={['clock.forcedRevealEvery', 'spawn.rampEvery']} />)
    const line = screen.getByTestId('config-proposals')
    expect(line.textContent).toBe(`Playing with proposals: ${reveal.label}, ${ramp.label}.`)
    expect(screen.getByRole('link', { name: reveal.label }).getAttribute('href')).toBe(
      `/decisions#q-${reveal.row}`,
    )
    cleanup()
    render(<ConfigChanges config={config} changes={[]} />)
    expect(screen.queryByTestId('config-proposals')).toBeNull()
  })

  it('names the fields that took a new default after a rule change', () => {
    render(<ConfigChanges config={config} changes={[]} updated={['combat.model']} />)
    expect(screen.getByRole('status').textContent).toMatch(
      /The rules changed since this config was saved/,
    )
  })

  it('shortValue shows numbers, words, and on/off', () => {
    expect([
      shortValue(3),
      shortValue('pool'),
      shortValue(true),
      shortValue(null),
      shortValue([{ name: 'Dawn' }]),
    ]).toEqual(['3', 'pool', 'on', 'off', 'changed'])
    expect(shortValue('pool', { pool: 'Your pool' })).toBe('Your pool')
  })

  it('gives a changed choice field its option phrase, not the stored key (audit pass 324)', () => {
    const changed = {
      ...config,
      calendar: { ...config.calendar, system: 'threat-dice' as const },
      rulings: { ...config.rulings, shopTiming: 'prepare-only' as const },
    }
    render(<ConfigChanges config={changed} changes={['calendar.system', 'rulings.shopTiming']} />)
    const items = screen.getAllByRole('listitem').map((li) => li.textContent)
    expect(items).toEqual([
      'Event Calendar: Threat dice (experiment)',
      'Shop timing: Only in the Prepare phase',
    ])
  })

  it('lists a changed list field item by item, not "changed" (audit pass 325)', () => {
    const changed = {
      ...config,
      player: { ...config.player, starterSkills: ['strike', 'mend'] },
      milestones: { ...config.milestones, surviveRounds: [4, 8] },
      combat: {
        ...config.combat,
        engage: {
          ...config.combat.engage,
          enemyDie: ['hit', 'hit', 'hit', 'miss', 'miss', 'special'],
        },
      },
    }
    render(
      <ConfigChanges
        config={changed}
        changes={['combat.engage.enemyDie', 'milestones.surviveRounds', 'player.starterSkills']}
      />,
    )
    const items = screen.getAllByRole('listitem').map((li) => li.textContent)
    expect(items).toEqual([
      'Enemy die faces: Hit, Hit, Hit, Miss, Miss, Special',
      'Survive to rounds: 4, 8',
      'Starter Skills: Strike, Mend',
    ])
  })

  it('spells out a changed Sundial or deck preset list, record by record (audit pass 326)', () => {
    const days = [
      { name: 'Dawn', grunts: 0, elites: 0, extraElites: 0, boon: 'respite' as const },
      { name: 'Blood Moon', grunts: 2, elites: 1, extraElites: 1, boon: 'none' as const },
    ]
    const calendar = config.calendar
    if (!calendar) throw new Error('no calendar')
    const changed = {
      ...config,
      calendar: { ...calendar, sundial: { ...calendar.sundial, days } },
      deck: {
        ...config.deck,
        presets: [
          {
            id: 'tiny',
            handSize: 3,
            cards: [
              { card: 'starter-move', quantity: 2 },
              { card: 'starter-gather', quantity: 1 },
            ],
          },
          { id: 'solo', handSize: 1, cards: [{ card: 'starter-move', quantity: 1 }] },
        ],
      },
    }
    render(<ConfigChanges config={changed} changes={['calendar.sundial.days', 'deck.presets']} />)
    const items = screen.getAllByRole('listitem').map((li) => li.textContent)
    expect(items).toEqual([
      'Sundial days: Dawn: no spawns, Respite; Blood Moon: 2 grunts, 1 elite, 1 extra elite',
      'Deck and hand presets: Preset 1: hand of 3, 2 Move, 1 Gather; Preset 2: hand of 1, 1 Move',
    ])
    // A single grunt reads in the singular, as every Config help names it (critique pass 88).
    expect(fieldValue('calendar.sundial.days', [{ ...days[1], grunts: 1 }])).toBe(
      'Blood Moon: 1 grunt, 1 elite, 1 extra elite',
    )
    expect(fieldValue('player.starterSkills', [])).toBe('none')
  })

  describe('edges that survive mutation (audit pass 765)', () => {
    it('reads a switched-off field as "off"', () => {
      expect(shortValue(false)).toBe('off')
      const changed = { ...config, knockout: { ...config.knockout, loseMaterials: false } }
      render(<ConfigChanges config={changed} changes={['knockout.loseMaterials']} />)
      expect(screen.getByRole('listitem').textContent).toBe('Knockout loses materials: off')
    })

    it('names a picked Skill by its name, not its capitalised id', () => {
      expect(fieldValue('milestones.skillFired', 'arcane-rain')).toBe('Arcane Rain')
      expect(fieldValue('player.starterSkills', ['aimed-shot', 'spark-burst'])).toBe(
        'Aimed Shot, Spark Burst',
      )
    })

    it('reads an emptied Sundial or deck preset list as "none"', () => {
      expect(fieldValue('calendar.sundial.days', [])).toBe('none')
      expect(fieldValue('deck.presets', [])).toBe('none')
    })

    it('falls back to the path for a field with no label', () => {
      render(<ConfigChanges config={{ x: { y: 2 } }} changes={['x.y']} updated={['x.z']} />)
      expect(screen.getByRole('listitem').textContent).toBe('x.y: 2')
      expect(screen.getByRole('status').textContent).toContain('new standard value: x.z.')
    })

    it('names each updated field by its label, and says nothing when none was updated', () => {
      render(
        <ConfigChanges config={config} changes={[]} updated={['combat.model', 'spawn.perSeat']} />,
      )
      expect(screen.getByRole('status').textContent).toBe(
        'The rules changed since this config was saved. These settings now use the new standard value: Combat model, Spawns scale with players.',
      )
      cleanup()
      render(<ConfigChanges config={config} changes={[]} />)
      expect(screen.queryByRole('status')).toBeNull()
    })
  })
})
