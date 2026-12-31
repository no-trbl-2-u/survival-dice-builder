import { defaultContent, targetPickTitle } from '@survival/content'
import { createGame, legalActions } from '@survival/engine'
import { fireEvent, render, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { atTarget, forceEngagement } from './devEngage.ts'
import { EngagePeek, EngageVitals, Targets } from './EngagementModal.tsx'
import { newRun } from './run.ts'

const config = defaultContent.config

describe('the engagement vitals name whose they are (16.3)', () => {
  it('reads health and guard alone solo', () => {
    const { container } = render(<EngageVitals state={createGame(config, 1)} />)
    expect(container.textContent).toMatch(/^ Health \d+\/\d+ Guard \d+$/)
  })

  it('starts with "Player 2" on the second player\'s turn in co-op', () => {
    const game = { ...createGame(config, 1, defaultContent, { players: 3 }), current: 1 }
    const { container } = render(<EngageVitals state={game} />)
    expect(container.textContent).toMatch(/^Player 2 Health \d+\/\d+/)
  })
})

describe('the paused engagement bar is named by what it shows (16.3)', () => {
  it('names its region "Engagement paused." and not "Engagement in progress"', () => {
    const view = within(render(<EngagePeek onReturn={() => {}} />).container)
    expect(view.getByRole('region', { name: 'Engagement paused.' })).toBeTruthy()
    expect(view.queryByRole('region', { name: 'Engagement in progress' })).toBeNull()
  })

  it('goes back to the engagement from its button', () => {
    const onReturn = vi.fn()
    const view = within(render(<EngagePeek onReturn={onReturn} />).container)
    fireEvent.click(view.getByRole('button', { name: 'Back to the engagement' }))
    expect(onReturn).toHaveBeenCalledOnce()
  })
})

describe('the target pick is named by its heading (16.3)', () => {
  it('names its region by the visible "Choose a target" heading', () => {
    const run = forceEngagement(newRun(config, 5), atTarget)
    if (!run) throw new Error('no target pick came up in the run')
    const view = within(
      render(<Targets state={run.state} legal={legalActions(run.state)} act={() => {}} />)
        .container,
    )
    const region = view.getByRole('region', { name: targetPickTitle() })
    const heading = view.getByRole('heading', { level: 3, name: targetPickTitle() })
    expect(region.getAttribute('aria-labelledby')).toBe(heading.id)
    expect(region.hasAttribute('aria-label')).toBe(false)
  })
})
