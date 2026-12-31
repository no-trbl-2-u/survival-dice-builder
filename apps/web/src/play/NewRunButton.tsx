import { leaveRunNote, leaveRunQuestion } from '@survival/content'
import { useId, useState } from 'react'

/**
 * The /play footer's New run button. A run in progress asks first, as the config reset on the
 * start panel does: leaving drops the run from the screen, and the first action of the next
 * run overwrites its autosave (critique pass 87). An ended run or a run with no actions goes
 * at once. The confirm group is named by the question it shows and described by the resume note.
 */
export function NewRunButton({
  inProgress,
  onNewRun,
}: Readonly<{ inProgress: boolean; onNewRun: () => void }>) {
  const [confirming, setConfirming] = useState(false)
  const question = useId()
  const note = useId()
  if (!inProgress) {
    return (
      <button type="button" onClick={onNewRun}>
        New run
      </button>
    )
  }
  return confirming ? (
    <span role="group" aria-labelledby={question} aria-describedby={note}>
      <span id={question}>{leaveRunQuestion()}</span> <span id={note}>{leaveRunNote()}</span>{' '}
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
