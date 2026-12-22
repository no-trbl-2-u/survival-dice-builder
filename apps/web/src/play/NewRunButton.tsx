import { useState } from 'react'

/**
 * The /play footer's New run button. A run in progress asks first, as the config reset on the
 * start panel does: leaving drops the run from the screen, and the first action of the next
 * run overwrites its autosave (critique pass 87). An ended run or a run with no actions goes
 * at once.
 */
export function NewRunButton({
  inProgress,
  onNewRun,
}: Readonly<{ inProgress: boolean; onNewRun: () => void }>) {
  const [confirming, setConfirming] = useState(false)
  if (!inProgress) {
    return (
      <button type="button" onClick={onNewRun}>
        New run
      </button>
    )
  }
  return confirming ? (
    <span role="group" aria-label="Leave this run?">
      Leave this run? You can resume it from the start panel.{' '}
      <button type="button" onClick={onNewRun}>
        Yes, leave this run
      </button>{' '}
      <button type="button" onClick={() => setConfirming(false)}>
        Keep playing
      </button>
    </span>
  ) : (
    <button type="button" onClick={() => setConfirming(true)}>
      New run
    </button>
  )
}
