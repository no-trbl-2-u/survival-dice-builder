import {
  draftFullText,
  draftPoolText,
  draftTitle,
  replaceSkillText,
  returnStarterText,
  returnStarterTitle,
} from '@survival/content'
import type { Action, GameState } from '@survival/engine'
import { useEffect, useRef } from 'react'
import { cardText, skillText } from './effectText.ts'
import styles from './Play.module.css'
import { seatName } from './PlayerPanel.tsx'
import { starterChoices } from './starterChoices.ts'
import { ofType } from './targets.ts'

type Props = Readonly<{ state: GameState; legal: readonly Action[]; act: (a: Action) => void }>

/**
 * A modal for choices that block the run: the Skill draft (keep one; then, with full slots, the
 * Skill it replaces) and the replace-starter return. Focus moves to its first button. In co-op
 * it names whose choice it is ("Player 2"), since the modal covers the banner and the Players
 * panel that say whose turn it is.
 */
export function DecisionDialog({ state, legal, act }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const drafts = ofType(legal, 'draftSkill')
  const replaces = ofType(legal, 'replaceSkill')
  const returns = ofType(legal, 'returnStarter')
  const open = drafts.length + replaces.length + returns.length > 0
  useEffect(() => {
    if (open) ref.current?.querySelector('button')?.focus()
  }, [open, legal])
  if (!open) return null
  const skill = (id: string) => state.content.skills.find((s) => s.id === id)
  /** ": 2 damage to 1 enemy within 1 hex", or nothing for an unknown Skill. */
  const effectOf = (id: string) => {
    const def = skill(id)
    return def ? `: ${skillText(def.effect, state.config.combat.model)}` : ''
  }
  const seat = state.players.length > 1 ? seatName(state, state.current) : null
  const title = drafts.length
    ? draftTitle()
    : replaces.length
      ? draftFullText(state.config, skill(state.draft?.kept ?? '')?.name ?? '', seat ?? undefined)
      : returnStarterTitle()
  return (
    <div className={styles.backdrop}>
      <div
        ref={ref}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={seat ? 'decision-seat decision-title' : 'decision-title'}
      >
        {seat ? (
          <p id="decision-seat" className={styles.muted}>
            {seat}
          </p>
        ) : null}
        <h2 id="decision-title" className={styles.panelTitle}>
          {title}
        </h2>
        {drafts.length > 0 && (
          <p className={styles.muted}>{draftPoolText(state.config, seat ?? undefined)}</p>
        )}
        {replaces.length > 0 && (
          <p className={styles.muted}>{replaceSkillText(seat ?? undefined)}</p>
        )}
        {returns.length > 0 && (
          <p className={styles.muted}>{returnStarterText(seat ?? undefined)}</p>
        )}
        <ul className={styles.choices}>
          {drafts.map((a, i) => (
            <li key={a.skill} className={styles.reveal} style={{ animationDelay: `${i * 120}ms` }}>
              <button type="button" onClick={() => act(a)}>
                Keep {skill(a.skill)?.name} ({skill(a.skill)?.faces.join(' + ')})
                <span className={styles.muted}>{effectOf(a.skill)}</span>
                {state.draft?.fromPool?.includes(a.skill) ? (
                  <span className={styles.muted}> (from {seat ? `${seat}'s` : 'your'} pool)</span>
                ) : null}
              </button>
            </li>
          ))}
          {replaces.map((a) => (
            <li key={a.skill}>
              <button type="button" onClick={() => act(a)}>
                Replace {skill(a.skill)?.name}
                <span className={styles.muted}>{effectOf(a.skill)}</span>
              </button>
            </li>
          ))}
          {starterChoices(state, returns).map(({ action, def, copies }) => (
            <li key={def.id}>
              <button type="button" onClick={() => act(action)}>
                Return {def.name}
                {copies > 1 && ` (${seat ? `${seat} has` : 'you have'} ${copies})`}
                <span className={styles.muted}>: {cardText(def, state.config)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
