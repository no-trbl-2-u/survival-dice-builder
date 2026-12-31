import { baseCurveTitle, defaultContent, milestoneIds } from '@survival/content'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { downloadRun } from './exportRun.ts'
import { newRun } from './run.ts'
import { RunSummary } from './RunSummary.tsx'

vi.mock('./exportRun.ts', () => ({ downloadRun: vi.fn() }))

afterEach(cleanup)

describe('run summary base health chart', () => {
  it('each bar says its round and base health in words to screen readers', () => {
    const run = newRun(defaultContent.config, 1)
    render(<RunSummary run={run} baseCurve={[10, 7]} onNewRun={() => {}} />)
    const items = within(screen.getByRole('list', { name: baseCurveTitle() })).getAllByRole(
      'listitem',
    )
    expect(items).toHaveLength(2)
    expect(items[1]?.querySelector('small')?.getAttribute('aria-hidden')).toBe('true')
    expect(items[1]?.querySelector('small')?.textContent).toBe('2: 7')
    expect(items[1]?.querySelector('.visually-hidden')?.textContent).toBe('Round 2: base health 7')
  })

  it('the chart list is named by its visible heading, with no fixed aria-label', () => {
    const run = newRun(defaultContent.config, 1)
    render(<RunSummary run={run} baseCurve={[10, 7]} onNewRun={() => {}} />)
    const heading = screen.getByRole('heading', { level: 3, name: baseCurveTitle() })
    const list = screen.getByRole('list', { name: 'Base health at the start of each round' })
    expect(list.getAttribute('aria-labelledby')).toBe(heading.id)
    expect(list.hasAttribute('aria-label')).toBe(false)
    expect(screen.queryByRole('list', { name: 'Base health by round' })).toBeNull()
  })
})

describe('run summary rules line', () => {
  it('says a standard run played the standard rules', () => {
    const run = newRun(defaultContent.config, 1)
    render(<RunSummary run={run} baseCurve={[10]} onNewRun={() => {}} />)
    expect(screen.getByTestId('config-changes').textContent).toContain(
      'Playing with the standard rules.',
    )
  })

  it('lists the changes the run played, with no link to edit them', () => {
    const config = { ...defaultContent.config, miniatureLimit: 12 }
    const run = newRun(config, 1)
    render(<RunSummary run={run} baseCurve={[10]} onNewRun={() => {}} />)
    const changes = screen.getByTestId('config-changes')
    expect(changes.textContent).toContain('Playing with 1 change from the standard rules:')
    expect(within(changes).getByRole('listitem').textContent).toMatch(/: 12$/)
    expect(within(changes).queryByRole('link', { name: 'review or reset' })).toBeNull()
  })
})

describe('run summary edges that survive mutation', () => {
  /** A run that ended in round 7 at level 3, with `upgrades` upgrades and 4 actions taken. */
  const ended = (upgrades: number) => {
    const run = newRun(defaultContent.config, 42)
    const state = {
      ...run.state,
      round: 7,
      level: 3,
      upgrades: Array.from({ length: upgrades }, (_, i) => `u${i}`),
    }
    return { ...run, state, actions: [{}, {}, {}, {}] } as never
  }

  it('names the round the base fell in as its labelled heading', () => {
    render(<RunSummary run={ended(0)} baseCurve={[10]} onNewRun={() => {}} />)
    const summary = screen.getByRole('region', { name: 'The base fell in round 7' })
    expect(summary).toBe(screen.getByTestId('run-summary'))
  })

  it('gives the seed, actions, level and a plural upgrade count', () => {
    render(<RunSummary run={ended(2)} baseCurve={[10]} onNewRun={() => {}} />)
    expect(screen.getByText(/^Seed /).textContent).toBe(
      'Seed 42 · 4 actions · level 3 · 2 upgrades',
    )
  })

  it('says "1 upgrade" for one upgrade and "0 upgrades" for none', () => {
    render(<RunSummary run={ended(1)} baseCurve={[10]} onNewRun={() => {}} />)
    expect(screen.getByText(/^Seed /).textContent).toBe('Seed 42 · 4 actions · level 3 · 1 upgrade')
    cleanup()
    render(<RunSummary run={ended(0)} baseCurve={[10]} onNewRun={() => {}} />)
    expect(screen.getByText(/^Seed /).textContent).toBe(
      'Seed 42 · 4 actions · level 3 · 0 upgrades',
    )
  })

  it('takes focus when it opens, so a keyboard reader lands on it', () => {
    render(<RunSummary run={ended(0)} baseCurve={[10]} onNewRun={() => {}} />)
    const summary = screen.getByTestId('run-summary')
    expect(summary.getAttribute('tabindex')).toBe('-1')
    expect(document.activeElement).toBe(summary)
  })

  it('draws each bar as a share of the highest round, with a hover title', () => {
    render(<RunSummary run={ended(0)} baseCurve={[8, 4, 2]} onNewRun={() => {}} />)
    const items = within(screen.getByRole('list', { name: baseCurveTitle() })).getAllByRole(
      'listitem',
    )
    expect(items.map((li) => li.getAttribute('title'))).toEqual([
      'Round 1: 8',
      'Round 2: 4',
      'Round 3: 2',
    ])
    const heights = items.map((li) => (li.querySelector('span') as HTMLElement).style.blockSize)
    expect(heights).toEqual(['100%', '50%', '25%'])
  })

  it('draws a curve of zeros as empty bars, not as broken heights', () => {
    render(<RunSummary run={ended(0)} baseCurve={[0, 0]} onNewRun={() => {}} />)
    const items = within(screen.getByRole('list', { name: baseCurveTitle() })).getAllByRole(
      'listitem',
    )
    expect(items.map((li) => (li.querySelector('span') as HTMLElement).style.blockSize)).toEqual([
      '0%',
      '0%',
    ])
  })

  it('lists every milestone of the run under its heading', () => {
    render(<RunSummary run={ended(0)} baseCurve={[10]} onNewRun={() => {}} />)
    const summary = screen.getByTestId('run-summary')
    expect(within(summary).getByRole('heading', { name: 'Milestones' })).toBeTruthy()
    const ids = milestoneIds(defaultContent.config.milestones)
    expect(ids.length).toBeGreaterThan(0)
    expect(within(summary).getAllByText(/^(Met|Not met):$/)).toHaveLength(ids.length)
  })

  it('saves the run file for this run and starts a new run from its buttons', () => {
    const onNewRun = vi.fn()
    const run = ended(0)
    render(<RunSummary run={run} baseCurve={[10]} onNewRun={onNewRun} />)
    fireEvent.click(screen.getByRole('button', { name: 'Save run file' }))
    expect(downloadRun).toHaveBeenCalledTimes(1)
    expect(vi.mocked(downloadRun).mock.calls[0]?.[0]).toBe(run)
    expect(typeof vi.mocked(downloadRun).mock.calls[0]?.[1]).toBe('number')
    expect(onNewRun).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'New run' }))
    expect(onNewRun).toHaveBeenCalledTimes(1)
    expect(downloadRun).toHaveBeenCalledTimes(1)
  })
})
