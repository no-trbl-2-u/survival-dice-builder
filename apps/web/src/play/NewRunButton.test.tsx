import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NewRunButton } from './NewRunButton.tsx'

afterEach(cleanup)

describe('NewRunButton', () => {
  it('asks before it leaves a run in progress (critique pass 87)', () => {
    const onNewRun = vi.fn()
    render(<NewRunButton inProgress onNewRun={onNewRun} />)
    fireEvent.click(screen.getByRole('button', { name: 'New run' }))
    expect(onNewRun).not.toHaveBeenCalled()
    const group = screen.getByRole('group', {
      name: 'Leave this run?',
      description: 'You can resume it from the start panel.',
    })
    expect(group.getAttribute('aria-label')).toBeNull()
    expect(group.textContent).toContain('Leave this run? You can resume it from the start panel.')
    fireEvent.click(screen.getByRole('button', { name: 'Yes, leave this run' }))
    expect(onNewRun).toHaveBeenCalledTimes(1)
  })

  it('keeps the run when the player chooses Keep playing', () => {
    const onNewRun = vi.fn()
    render(<NewRunButton inProgress onNewRun={onNewRun} />)
    fireEvent.click(screen.getByRole('button', { name: 'New run' }))
    fireEvent.click(screen.getByRole('button', { name: 'Keep playing' }))
    expect(onNewRun).not.toHaveBeenCalled()
    expect(screen.queryByRole('group')).toBeNull()
    expect(screen.getByRole('button', { name: 'New run' })).toBeTruthy()
  })

  it('starts a new run at once when there is no run in progress', () => {
    const onNewRun = vi.fn()
    render(<NewRunButton inProgress={false} onNewRun={onNewRun} />)
    fireEvent.click(screen.getByRole('button', { name: 'New run' }))
    expect(onNewRun).toHaveBeenCalledTimes(1)
  })
})
