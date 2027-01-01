import { useState, type ChangeEvent } from 'react'
import {
  combatText,
  defaultConfigMeta,
  defaultContent,
  enemyMoveText,
  goalText,
  milestoneText,
  knockoutText,
  resetConfirmQuestion,
  roundText,
  seedHint,
  siegeText,
  type GameConfig,
} from '@survival/content'
import { ConfigChanges } from '../config/ConfigChanges.tsx'
import { resetConfig, type KeyValue } from '../config/configStore.ts'
import { importRun, readAutosave } from './exportRun.ts'
import styles from './Play.module.css'
import type { Run } from './run.ts'
import { isSeedBlank, parseSeed, SEED_ERROR } from './seed.ts'

/** Which Combat a new run plays: engagements (Spec v2), or the older exchanges kept for playtests. */
export type CombatModel = 'exchange' | 'engage'

/** The Combat choice names, shared with /config. */
const COMBAT_LABEL = defaultConfigMeta['combat.model']?.options ?? {}

/**
 * The one short sentence that describes the Combat select for each choice (critique pass 85).
 * A screen reader reads it on each focus, so the full rules stay out of it.
 */
const COMBAT_SHORT: Record<CombatModel, string> = {
  engage: "Engagements: a card's Engage option starts an engagement where you stand.",
  exchange: 'Exchanges: the older Combat, kept for playtests.',
}

/**
 * The full rules for each Combat choice: how a Combat plays under it in this config, how far
 * enemies move at each Combat (both choices move them), and the siege, from `ruleText`.
 */
function combatRules(config: GameConfig, combat: CombatModel): string {
  return `${combatText(config, combat, defaultContent)} ${enemyMoveText(config)} ${siegeText(defaultContent)}`
}

/** Every player count the config allows, fewest first. */
function playerCounts(config: GameConfig): number[] {
  const { min, max } = config.players
  return Array.from({ length: Math.max(0, max - min + 1) }, (_, i) => min + i)
}

type Props = Readonly<{
  /** The config new runs use, and the fields where it differs from the standard rules. */
  config: GameConfig
  changes: readonly string[]
  updated: readonly string[]
  store: KeyValue | undefined
  /** The config's Combat model: the select starts there. */
  combat: CombatModel
  onStart: (players: number, seed: number, combat: CombatModel) => void
  onLoad: (run: Run) => void
}>

/** Before a run: player count, seed, config status, load a file, or resume the autosave. */
export function StartPanel({
  config,
  changes,
  updated,
  store,
  combat: configCombat,
  onStart,
  onLoad,
}: Props) {
  const [players, setPlayers] = useState(config.players.min)
  const [combat, setCombat] = useState<CombatModel>(configCombat)
  const [seed, setSeed] = useState(() => String(Date.now() % 100000))
  const [error, setError] = useState<string | null>(null)
  const [saved] = useState(() => readAutosave(store))
  // The reset asks first, as on /config.
  const [confirming, setConfirming] = useState(false)
  const seedValue = parseSeed(seed)
  const seedBlank = isSeedBlank(seed)
  const load = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const result = importRun(await file.text(), Date.now())
    if ('error' in result) setError(result.error)
    else onLoad(result.run)
  }
  return (
    <section className={styles.panel} aria-labelledby="start-title" data-testid="start-panel">
      <h2 id="start-title" className={styles.panelTitle}>
        New run
      </h2>
      <p>{goalText()}</p>
      {/* The round, milestone and knockout rules wait behind a summary, so the form comes
          soon after the goal (critique pass 96). */}
      <details className={styles.muted} data-testid="run-rules">
        <summary>How a run goes: rounds, milestones and knockouts</summary>
        <p>
          {roundText(config)} {milestoneText(config, defaultContent)} {knockoutText(config)}
        </p>
      </details>
      <p className={styles.muted}>
        New here? The <a href="/">home page</a> explains what you start with and how a round goes.
      </p>
      <form
        className={styles.startForm}
        onSubmit={(e) => {
          e.preventDefault()
          if (seedValue !== null) onStart(players, seedValue, combat)
        }}
      >
        <label>
          Players{' '}
          <select value={players} onChange={(e) => setPlayers(Number(e.target.value))}>
            {playerCounts(config).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label>
          Seed{' '}
          <input
            inputMode="numeric"
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
            aria-invalid={seedValue === null && !seedBlank}
            aria-describedby={seedValue === null ? 'seed-error seed-hint' : 'seed-hint'}
          />
        </label>
        <label>
          Combat{' '}
          <select
            value={combat}
            onChange={(e) => setCombat(e.target.value as CombatModel)}
            aria-describedby="combat-hint"
          >
            <option value="engage">{COMBAT_LABEL.engage ?? 'engage'}</option>
            <option value="exchange">{COMBAT_LABEL.exchange ?? 'exchange'}</option>
          </select>
        </label>
        <button type="submit" className={styles.primary} disabled={seedValue === null}>
          Start a run
        </button>
      </form>
      {seedValue === null &&
        (seedBlank ? (
          <p id="seed-error" key="seed-blank">
            {SEED_ERROR}
          </p>
        ) : (
          <p id="seed-error" key="seed-invalid" role="alert">
            {SEED_ERROR}
          </p>
        ))}
      <p id="seed-hint" className={styles.muted}>
        {seedHint()}
      </p>
      <p id="combat-hint" className={styles.muted}>
        {COMBAT_SHORT[combat]}
      </p>
      <details className={styles.muted} data-testid="combat-rules">
        <summary>How Combat plays with this choice</summary>
        <p>{combatRules(config, combat)}</p>
      </details>
      <div className={styles.muted}>
        <ConfigChanges config={config} changes={changes} updated={updated} reviewHref="/config" />
        {changes.length === 0 ? (
          <a href="/config">Change the config</a>
        ) : confirming ? (
          <span role="group" aria-labelledby="start-reset-question">
            <span id="start-reset-question">{resetConfirmQuestion()}</span>{' '}
            <button
              type="button"
              onClick={() => {
                resetConfig(store)
                window.location.assign('/play')
              }}
            >
              Yes, reset every value
            </button>{' '}
            <button type="button" onClick={() => setConfirming(false)}>
              Keep my values
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirming(true)}>
            Reset to the standard rules
          </button>
        )}
      </div>
      {saved ? (
        <p>
          <button type="button" onClick={() => onLoad(saved)}>
            Resume saved run (round {saved.state.round}, {saved.players}{' '}
            {saved.players === 1 ? 'player' : 'players'})
          </button>{' '}
          <span className={styles.muted}>Saved in this browser only.</span>
        </p>
      ) : null}
      <div className={styles.fileLabel}>
        <label>
          Load a run file{' '}
          <input
            type="file"
            accept="application/json,.json"
            aria-describedby="load-hint"
            onChange={load}
          />
        </label>
        <p id="load-hint" className={styles.muted}>
          To make one, choose Save run file during a run or on its summary.
        </p>
      </div>
      {error ? (
        <p role="alert" className={styles.health}>
          {error}
        </p>
      ) : null}
    </section>
  )
}
