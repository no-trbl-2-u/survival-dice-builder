import { miniatureLimitText } from '@survival/content'
import type { GameState } from '@survival/engine'
import styles from './Play.module.css'

const SETUP = { id: 'setup', label: 'Setup' } as const

const PHASES = [
  { id: 'prepare', label: 'Prepare' },
  { id: 'combat', label: 'Combat' },
] as const

type Props = Readonly<{ state: GameState }>

/**
 * Round, the 2 phases (the current one filled and marked), with a Setup entry before them
 * while the players place their figures, so the bar names the same step as the next-step
 * banner, and the board counters: tiles
 * left and enemy miniatures on the map against the miniature limit (rule 10.5). The enemy
 * counter is a toggle that opens the limit's rule sentence, so touch, keyboard and screen
 * reader users can read it, not only mouse users through a tooltip. The arrow
 * on the current phase is decoration; `aria-current` already tells screen readers, and the
 * dot after the tile count is hidden from them too.
 */
export function PhaseBar({ state }: Props) {
  return (
    <header className={styles.phaseBar} data-testid="phase-bar">
      <strong className={styles.round}>Round {state.round}</strong>
      {state.players.length > 1 && state.phase !== 'ended' ? (
        <strong className={styles.turn} data-testid="turn">
          Player {state.current + 1}&apos;s turn
        </strong>
      ) : null}
      <ol className={styles.phases} aria-label="Phases">
        {(state.phase === 'setup' ? [SETUP, ...PHASES] : PHASES).map((p) => {
          const current = state.phase === p.id
          return (
            <li
              key={p.id}
              className={`${styles.phase} ${styles[p.id]} ${current ? styles.current : ''}`}
              aria-current={current ? 'step' : undefined}
            >
              {current ? <span aria-hidden="true">▶ </span> : null}
              {p.label}
            </li>
          )
        })}
      </ol>
      <div className={styles.counters}>
        <span>
          Tiles left {state.tileDeck.length}
          <span aria-hidden="true"> ·</span>
        </span>
        <details className={styles.limitDetails} data-testid="enemy-limit">
          <summary data-testid="enemy-count">
            Enemies {state.enemies.length} of {state.config.miniatureLimit} (miniature limit)
          </summary>
          <p>{miniatureLimitText(state.config)}</p>
        </details>
      </div>
    </header>
  )
}
