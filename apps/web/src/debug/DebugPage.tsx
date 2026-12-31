import { botChoice } from '@survival/bot'
import { defaultContent, playersText, seedHint } from '@survival/content'
import {
  applyAction,
  createGame,
  legalActions,
  type Action,
  type GameState,
} from '@survival/engine'
import { useEffect, useReducer, useRef, useState } from 'react'
import { issuesUrl, rulesUrl } from '../decisions/Inline.tsx'
import { ActionLabel } from './ActionLabel.tsx'
import styles from './DebugPage.module.css'
import { EventLog } from './EventLog.tsx'
import { StateView } from './StateView.tsx'
import { type StepResult, stepStatus } from './stepStatus.ts'
import { exportRun } from '../play/exportRun.ts'
import { replay } from '../play/run.ts'
import { isSeedBlank, parseSeed, SEED_ERROR } from '../play/seed.ts'

type Run = Readonly<{
  seed: number
  state: GameState
  actions: readonly Action[]
  /** The last step, for the status line; null at the start of a run. */
  last: StepResult | null
}>

type Msg =
  | { kind: 'new'; seed: number }
  | { kind: 'act'; action: Action }
  | { kind: 'bot'; steps: number; by: 'bot step' | 'autoplay' }

/** Autoplay stops after this many bot actions (a stuck bot cannot freeze the page). */
const AUTOPLAY_LIMIT = 5000

/** The console seats the fewest players the config allows (rule 1). */
const CONSOLE_PLAYERS = defaultContent.config.players.min

/** "1 player": the console's seat count, worded by the content layer. */
const consolePlayersText = playersText({
  ...defaultContent.config,
  players: { min: CONSOLE_PLAYERS, max: CONSOLE_PLAYERS },
})

/** Holds the run as seed + actions; every state comes from the engine. */
function reducer(run: Run, msg: Msg): Run {
  if (msg.kind === 'new') {
    return {
      seed: msg.seed,
      state: createGame(defaultContent.config, msg.seed, defaultContent, {
        players: CONSOLE_PLAYERS,
      }),
      actions: [],
      last: null,
    }
  }
  if (msg.kind === 'bot') {
    let state = run.state
    const actions = [...run.actions]
    for (let i = 0; i < msg.steps; i++) {
      const action = botChoice(state)
      if (!action) break
      state = applyAction(state, action).state
      actions.push(action)
    }
    const applied = actions.length - run.actions.length
    const cutOff = msg.by === 'autoplay' && applied === msg.steps && state.phase !== 'ended'
    const last = {
      by: msg.by,
      actions: applied,
      events: state.log.length - run.state.log.length,
      ...(cutOff ? { limit: msg.steps } : {}),
    }
    return { ...run, state, actions, last }
  }
  const state = applyAction(run.state, msg.action).state
  return {
    ...run,
    state,
    actions: [...run.actions, msg.action],
    last: { by: 'action', actions: 1, events: state.log.length - run.state.log.length },
  }
}

/**
 * Developer console for the engine: the legal actions as buttons, the state, and the event log
 * with rule ids. Ugly by design; it exists so every engine phase can be played on the live site
 * before the real UI (phases 11-12). It never decides a rule.
 */
export function DebugPage() {
  const [seedText, setSeedText] = useState('1')
  const seedValue = parseSeed(seedText)
  const seedBlank = isSeedBlank(seedText)
  const [run, dispatch] = useReducer(reducer, undefined, () =>
    reducer({} as Run, { kind: 'new', seed: 1 }),
  )
  // What the last Copy replay did; any later step clears it, so it never names a stale replay.
  const [copied, setCopied] = useState<'copied' | 'failed' | null>(null)
  const actions = legalActions(run.state)
  const heading = useRef<HTMLHeadingElement>(null)
  const refocus = useRef(false)

  /** Applies a step, then returns focus to the action list (its buttons are all replaced). */
  const step = (msg: Msg) => {
    refocus.current = true
    setCopied(null)
    dispatch(msg)
  }

  useEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    heading.current?.focus()
  }, [run])

  // The replay is a /play run file (version, config, seed, actions), so Load a run file reads it.
  const copyReplay = async () => {
    try {
      const file = exportRun(replay(defaultContent.config, run.seed, CONSOLE_PLAYERS, run.actions))
      await navigator.clipboard.writeText(JSON.stringify(file))
      setCopied('copied')
    } catch {
      setCopied('failed')
    }
  }

  return (
    <div className={styles.page}>
      <p>
        Play the rules engine one action at a time. Each log line starts with the section of the{' '}
        <a href={rulesUrl}>written rules</a> (on GitHub) it follows, in [brackets]. The console
        always plays {consolePlayersText} under the standard rules, not a config saved on the{' '}
        <a href="/config">Config</a> page. Bot step lets the bot choose the next action. Autoplay
        lets the bot play up to {AUTOPLAY_LIMIT} actions, usually to the end of the run. Copy replay
        copies the run as a run file, to paste into a bug report:{' '}
        <a href={issuesUrl}>open an issue</a> (on GitHub). Saved as a .json file, it replays through
        Load a run file on the <a href="/play">Play</a> page.
      </p>
      <form
        className={styles.controls}
        onSubmit={(e) => {
          e.preventDefault()
          if (seedValue === null) return
          setCopied(null)
          dispatch({ kind: 'new', seed: seedValue })
        }}
      >
        <label>
          Seed{' '}
          <input
            inputMode="numeric"
            value={seedText}
            onChange={(e) => setSeedText(e.target.value)}
            aria-invalid={seedValue === null && !seedBlank}
            aria-describedby={
              seedValue === null ? 'debug-seed-error debug-seed-hint' : 'debug-seed-hint'
            }
          />
        </label>
        {seedValue === null &&
          (seedBlank ? (
            <span id="debug-seed-error" key="seed-blank">
              {SEED_ERROR}
            </span>
          ) : (
            <span id="debug-seed-error" key="seed-invalid" role="alert">
              {SEED_ERROR}
            </span>
          ))}
        <button type="submit" disabled={seedValue === null}>
          New run
        </button>
        <button type="button" onClick={() => step({ kind: 'bot', steps: 1, by: 'bot step' })}>
          Bot step
        </button>
        <button
          type="button"
          onClick={() => step({ kind: 'bot', steps: AUTOPLAY_LIMIT, by: 'autoplay' })}
        >
          Autoplay
        </button>
        <button type="button" onClick={copyReplay}>
          {copied === 'copied'
            ? 'Replay copied'
            : copied === 'failed'
              ? 'Copy failed'
              : 'Copy replay'}
        </button>
        <span>
          {run.actions.length} action{run.actions.length === 1 ? '' : 's'}
        </span>
      </form>
      <p id="debug-seed-hint">{seedHint()}</p>
      <p role="status" data-testid="step-status">
        {run.last ? stepStatus(run.last, run.state) : ''}
      </p>

      <section aria-labelledby="actions-heading">
        <h2 id="actions-heading" ref={heading} tabIndex={-1}>
          Actions you can take ({actions.length})
        </h2>
        {actions.length === 0 ? (
          <p>The run has ended.</p>
        ) : (
          <ul className={styles.actions} data-testid="actions">
            {actions.map((action) => (
              <li key={JSON.stringify(action)}>
                <button type="button" onClick={() => step({ kind: 'act', action })}>
                  <ActionLabel action={action} state={run.state} ids />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className={styles.columns}>
        <StateView state={run.state} />
        <EventLog events={run.state.log} />
      </div>
    </div>
  )
}
