import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  defaultContent,
  goalText,
  knockoutText,
  milestoneText,
  roundText,
  type GameConfig,
} from '@survival/content'
import { StartPanel } from './StartPanel.tsx'

const panel = (config: GameConfig = defaultContent.config) =>
  render(
    <StartPanel
      config={config}
      changes={[]}
      updated={[]}
      store={undefined}
      combat="engage"
      onStart={() => {}}
      onLoad={() => {}}
    />,
  )

describe('StartPanel', () => {
  it('says where a run file comes from, with the one button name /play uses (critique pass 51)', () => {
    const view = panel()
    const input = view.getByLabelText('Load a run file')
    expect(input.closest('label')?.textContent?.trim()).toBe('Load a run file')
    expect(input.getAttribute('aria-describedby')).toBe('load-hint')
    expect(document.getElementById('load-hint')?.textContent).toBe(
      'To make one, choose Save run file during a run or on its summary.',
    )
    view.unmount()
  })

  it('names each Combat choice and calls Exchanges the older Combat, not the written rules (Spec v2 6.10, critique pass 51)', () => {
    panel()
    const hint = () => document.getElementById('combat-hint')?.textContent ?? ''
    // The select is labelled Combat, so the hint starts with the rule, not a second "Combat:".
    expect(hint()).toMatch(/^Engagements: /)
    fireEvent.change(screen.getByLabelText(/Combat/), { target: { value: 'exchange' } })
    expect(hint()).toBe('Exchanges: the older Combat, kept for playtests.')
    expect(hint()).not.toMatch(/written rules/)
  })

  it('describes the Combat select with one short sentence and puts the full rules in a details element (critique pass 85)', () => {
    const { container } = panel()
    const select = within(container).getByLabelText(/Combat/)
    expect(select.getAttribute('aria-describedby')).toBe('combat-hint')
    const hint = () => container.querySelector('#combat-hint')?.textContent ?? ''
    const rules = () => within(container).getByTestId('combat-rules')
    for (const value of ['engage', 'exchange']) {
      fireEvent.change(select, { target: { value } })
      expect(hint().split(/\s+/).length).toBeLessThanOrEqual(20)
      expect(rules().tagName).toBe('DETAILS')
      expect(rules().contains(container.querySelector('#combat-hint'))).toBe(false)
    }
    expect(within(rules()).getByText('How Combat plays with this choice').tagName).toBe('SUMMARY')
    expect(rules().textContent).toMatch(/In each exchange you draw a new hand/)
  })

  it('says how far enemies move at each Combat, from the saved config, under both choices (7.5, critique pass 43)', () => {
    const base = defaultContent.config
    const { container } = panel({ ...base, combat: { ...base.combat, enemyMoveHexes: 1 } })
    const rules = () => within(container).getByTestId('combat-rules').textContent ?? ''
    const move =
      'At each Combat, before the spawn nodes and elite spawn nodes spawn, each enemy, oldest first, moves up to 1 hex toward its target and stops next to it.'
    expect(rules()).toContain(move)
    fireEvent.change(within(container).getByLabelText(/Combat/), { target: { value: 'exchange' } })
    expect(rules()).toContain(move)
  })

  it('says how a round turns over before a run, so Prepare has an end too (5.1, critique pass 43)', () => {
    const base = defaultContent.config
    const intro = (config: GameConfig) =>
      within(panel(config).container).getByTestId('run-rules').textContent ?? ''
    expect(intro(base)).toContain(
      'Each round is Prepare, then Combat, and each phase goes once through your deck.',
    )
    const solo = intro({ ...base, players: { min: 1, max: 1 } })
    expect(solo).toContain('each phase goes once through your deck.')
    expect(solo).not.toMatch(/share one screen/)
  })

  it('keeps only the goal above the form and puts the round, milestone and knockout rules in a closed details element (critique pass 96)', () => {
    const { container } = panel()
    const first = container.querySelector('p')
    expect(first?.textContent).toBe(goalText())
    const rules = within(container).getByTestId('run-rules') as HTMLDetailsElement
    expect(rules.tagName).toBe('DETAILS')
    expect(rules.open).toBe(false)
    expect(
      within(rules).getByText('How a run goes: rounds, milestones and knockouts').tagName,
    ).toBe('SUMMARY')
    const config = defaultContent.config
    expect(rules.textContent).toContain(roundText(config))
    expect(rules.textContent).toContain(milestoneText(config, defaultContent))
    expect(rules.textContent).toContain(knockoutText(config))
    // The goal sentence and the rules come before the form, and the rules are not in it.
    const form = container.querySelector('form')
    expect(form).not.toBeNull()
    expect(
      rules.compareDocumentPosition(form as Node) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(first?.textContent).not.toContain(knockoutText(config))
  })

  it('links the home page for a newcomer, under the goal paragraph (critique pass 84)', () => {
    const { container } = panel()
    const link = within(container).getByRole('link', { name: 'home page' })
    expect(link.getAttribute('href')).toBe('/')
    expect(link.closest('p')?.textContent).toBe(
      'New here? The home page explains what you start with and how a round goes.',
    )
    // The goal paragraph stays first.
    expect(container.querySelector('p')?.textContent).not.toMatch(/New here/)
  })

  it('reads its rule lines and player counts from the saved config, not the default (7.8, 9.7)', () => {
    const base = defaultContent.config
    const view = within(
      panel({
        ...base,
        players: { min: 2, max: 3 },
        knockout: { ...base.knockout, loseMaterials: true, loseCurrency: false },
      }).container,
    )
    const players = view.getByLabelText(/Players/) as HTMLSelectElement
    expect([...players.options].map((o) => o.textContent)).toEqual(['2', '3'])
    expect(players.value).toBe('2')
    const intro = view.getByTestId('run-rules').textContent ?? ''
    expect(intro).toMatch(/They lose all their materials\./)
    expect(intro).not.toMatch(/currency/)
    expect(intro).toMatch(
      /tracks 8 milestones, such as Survive to round 5 and Defeat an elite\. With these rules 3 are out of reach: Fire Arcane Rain \(a level 3 Skill, which needs Training III\), Buy 3 base upgrades and Reveal 10 tiles\./,
    )
  })

  it('asks before the reset clears the saved config, with the /config labels', () => {
    const view = within(
      render(
        <StartPanel
          config={defaultContent.config}
          changes={['players.max']}
          updated={[]}
          store={undefined}
          combat="engage"
          onStart={() => {}}
          onLoad={() => {}}
        />,
      ).container,
    )
    fireEvent.click(view.getByRole('button', { name: 'Reset to the standard rules' }))
    // The group is named by the question it shows, not by a fixed label the page never shows.
    expect(
      view.getByRole('group', { name: 'Reset every value to the standard rules?' }),
    ).toBeTruthy()
    expect(view.queryByRole('group', { name: 'Reset to the standard rules?' })).toBeNull()
    expect(view.getByRole('button', { name: 'Yes, reset every value' })).toBeTruthy()
    fireEvent.click(view.getByRole('button', { name: 'Keep my values' }))
    expect(
      view.queryByRole('group', { name: 'Reset every value to the standard rules?' }),
    ).toBeNull()
    expect(view.getByRole('button', { name: 'Reset to the standard rules' })).toBeTruthy()
  })

  it('does not start a run while the seed is not a whole number', () => {
    const starts: number[] = []
    const view = within(
      render(
        <StartPanel
          config={defaultContent.config}
          changes={[]}
          updated={[]}
          store={undefined}
          combat="engage"
          onStart={(_players, seed) => starts.push(seed)}
          onLoad={() => {}}
        />,
      ).container,
    )
    const input = view.getByLabelText(/Seed/)
    const start = view.getByRole('button', { name: 'Start a run' }) as HTMLButtonElement
    fireEvent.change(input, { target: { value: '' } })
    expect(start.disabled).toBe(true)
    expect(view.queryByRole('alert')).toBeNull()
    expect(view.getByText('Type a whole number.')).toBeTruthy()
    expect(input.getAttribute('aria-invalid')).toBe('false')
    fireEvent.change(input, { target: { value: 'abc' } })
    expect(start.disabled).toBe(true)
    expect(view.getByRole('alert').textContent).toBe('Type a whole number.')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    fireEvent.submit(start.closest('form') as HTMLFormElement)
    expect(starts).toEqual([])
    fireEvent.change(input, { target: { value: '42' } })
    expect(start.disabled).toBe(false)
    expect(view.queryByRole('alert')).toBeNull()
    fireEvent.click(start)
    expect(starts).toEqual([42])
  })
})
