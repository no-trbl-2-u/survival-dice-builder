import { defaultContent } from '@survival/content'
import { createGame } from '@survival/engine'
import { fireEvent, render, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { EngagePeek, EngageVitals } from './EngagementModal.tsx'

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
