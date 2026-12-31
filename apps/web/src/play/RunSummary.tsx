import { baseCurveTitle, changedFields, defaultContent } from '@survival/content'
import { useEffect, useRef } from 'react'
import { ConfigChanges } from '../config/ConfigChanges.tsx'
import { downloadRun } from './exportRun.ts'
import { MilestoneList } from './MilestoneList.tsx'
import styles from './Play.module.css'
import type { Run } from './run.ts'

type Props = Readonly<{ run: Run; baseCurve: readonly number[]; onNewRun: () => void }>

/**
 * The end of the run: cause, round, level, the rules it played (the changes from the standard
 * rules, as the start panel lists them), milestones, base health by round, and the export.
 * Each bar's short "1: 10" label is hidden from screen readers, which hear
 * "Round 1: base health 10" instead.
 */
export function RunSummary({ run, baseCurve, onNewRun }: Props) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => ref.current?.focus(), [])
  const s = run.state
  const download = () => downloadRun(run, Date.now())
  const max = Math.max(1, ...baseCurve)
  return (
    <section
      ref={ref}
      tabIndex={-1}
      className={styles.summary}
      aria-labelledby="summary-title"
      data-testid="run-summary"
    >
      <h2 id="summary-title" className={styles.summaryTitle}>
        The base fell in round {s.round}
      </h2>
      <p className={styles.muted}>
        Seed {run.seed} · {run.actions.length} actions · level {s.level} · {s.upgrades.length}{' '}
        {s.upgrades.length === 1 ? 'upgrade' : 'upgrades'}
      </p>
      <div className={styles.muted}>
        <ConfigChanges
          config={run.config}
          changes={changedFields(run.config, defaultContent.config)}
        />
      </div>
      <h3 className={styles.subTitle}>Milestones</h3>
      <MilestoneList state={s} />
      <h3 id="summary-curve-title" className={styles.subTitle}>
        {baseCurveTitle()}
      </h3>
      <ol className={styles.curve} aria-labelledby="summary-curve-title">
        {baseCurve.map((h, i) => (
          <li key={i} title={`Round ${i + 1}: ${h}`}>
            <span className={styles.bar} style={{ blockSize: `${(h / max) * 100}%` }} />
            <small aria-hidden="true">
              {i + 1}: {h}
            </small>
            <span className="visually-hidden">
              Round {i + 1}: base health {h}
            </span>
          </li>
        ))}
      </ol>
      <div className={styles.row}>
        <button type="button" className={styles.primary} onClick={download}>
          Save run file
        </button>
        <button type="button" onClick={onNewRun}>
          New run
        </button>
      </div>
    </section>
  )
}
