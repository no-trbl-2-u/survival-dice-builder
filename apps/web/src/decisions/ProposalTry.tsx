import { adviceText, measuredText, proposalsIn, type Proposal } from '@survival/content'
import { useState } from 'react'
import { applyProposalToStore, browserStorage, loadConfig } from '../config/configStore.ts'
import { useClient } from '../useClient.ts'
import styles from './DecisionsPage.module.css'

/**
 * A reading's proposal on /decisions: its measured effect under engagements, the recommendation,
 * and "Try <label> on the Play page", which sets it in this browser's config (the other changes
 * stay) and opens /play. The label in the button tells the six buttons apart in a screen reader's
 * button list (critique pass 91). An option that acts only under exchanges has no button. The
 * reading's own "Proposed:" line says what the proposal does, so the block does not restate it
 * (critique pass 59).
 */
export function ProposalTry({ proposal }: Readonly<{ proposal: Proposal }>) {
  const [error, setError] = useState<string | null>(null)
  // The build cannot see this browser's config: it offers the button, then the browser checks.
  const client = useClient()
  const playing =
    client && proposalsIn(loadConfig(browserStorage()).config).some((p) => p.id === proposal.id)
  const tryIt = () => {
    const problems = applyProposalToStore(browserStorage(), proposal)
    if (problems.length > 0) {
      setError(`Not saved: ${problems.map((p) => p.message).join(' ')}`)
      return
    }
    window.location.assign('/play')
  }
  return (
    <div className={styles.proposal} data-proposal={proposal.id}>
      <p className={styles.muted}>{measuredText(proposal)}</p>
      <p>{adviceText(proposal)}</p>
      {proposal.measured ? (
        playing ? (
          <p>
            Your config plays with this proposal now. <a href="/play">Play</a> or{' '}
            <a href="/config">review or reset</a>.
          </p>
        ) : (
          <p>
            <button type="button" className="brass" onClick={tryIt}>
              Try {proposal.label} on the Play page
            </button>{' '}
            <span className={styles.muted}>
              Saved in this browser only. The default rules do not change.
            </span>
          </p>
        )
      ) : null}
      {error ? (
        <p role="alert" className={styles.differs}>
          {error}
        </p>
      ) : null}
    </div>
  )
}
