import type { GameState, Phase } from '@survival/engine'

/** The phase in words, as the /play phase bar names it. */
export const PHASE_WORDS: Record<Phase, string> = {
  setup: 'Setup',
  prepare: 'Prepare',
  combat: 'Combat',
  ended: 'Run over',
}

/**
 * What one console step did: who stepped, how many actions it applied, how many events it logged,
 * and the action limit it stopped at when it was cut off before the run ended.
 */
export type StepResult = Readonly<{
  by: 'action' | 'bot step' | 'autoplay'
  actions: number
  events: number
  limit?: number
}>

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/**
 * One short line for the console's status region, so a screen reader hears a summary of the
 * step instead of every log line it added (one Autoplay can add hundreds).
 */
export function stepStatus(step: StepResult, state: GameState): string {
  const where =
    state.phase === 'ended'
      ? `The run ended in round ${state.round}.`
      : `Round ${state.round}, ${PHASE_WORDS[state.phase]}.`
  if (step.by === 'autoplay') {
    const cut = step.limit === undefined ? '' : ` Stopped at the ${step.limit}-action limit.`
    return `Autoplay: ${plural(step.actions, 'action')}.${cut} ${where}`
  }
  const who = step.by === 'bot step' ? 'Bot step' : 'Action'
  return `${who}: ${plural(step.events, 'new event')}. ${where}`
}
