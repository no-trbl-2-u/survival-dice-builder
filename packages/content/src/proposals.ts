import raw from '../data/proposals.json' with { type: 'json' }
import { defaultConfigMeta } from './configMeta.ts'
import { defaultContent } from './content.ts'
import { settingValueText } from './decisions.ts'
import { ruleLineFor } from './ruleText.ts'
import { GameConfigSchema, type GameConfig } from './schemas/config.ts'
import type { ConfigMeta } from './schemas/configMeta.ts'
import {
  ProposalsFileSchema,
  type Batch,
  type Measured,
  type Proposal,
} from './schemas/proposals.ts'

/**
 * The value at a dotted path, or undefined when the path is not there. Only own keys count, so
 * an inherited name such as `toString` is not a path.
 */
function valueAt(config: unknown, path: string): unknown {
  return path
    .split('.')
    .reduce<unknown>(
      (node, key) =>
        node !== null && typeof node === 'object' && Object.hasOwn(node, key)
          ? (node as Record<string, unknown>)[key]
          : undefined,
      config,
    )
}

/** True when the path names a field the config has (not a group, not an inherited name). */
function hasPath(config: unknown, path: string): boolean {
  const keys = path.split('.')
  const last = keys.pop() ?? ''
  const parent = keys.length > 0 ? valueAt(config, keys.join('.')) : config
  if (parent === null || typeof parent !== 'object' || Array.isArray(parent)) return false
  if (!Object.hasOwn(parent, last)) return false
  const value = (parent as Record<string, unknown>)[last]
  return value === null || typeof value !== 'object' || Array.isArray(value)
}

/** A copy of `node` with `value` at `keys`; every key must already exist. */
function setIn(node: unknown, keys: readonly string[], value: unknown): unknown {
  const [key, ...rest] = keys
  if (key === undefined) return value
  const record = node as Record<string, unknown>
  return { ...record, [key]: setIn(record[key], rest, value) }
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** The config with every option of the proposal set, unchecked (a draft may be mid-edit). */
export function withProposal<T>(config: T, proposal: Proposal): T {
  return proposal.options.reduce<T>((c, o) => setIn(c, o.path.split('.'), o.value) as T, config)
}

/**
 * The config with the proposal's options set, checked against the config schema. The input is
 * not changed.
 *
 * @rule 18.1
 * @throws when the result is not a valid config.
 */
export function applyProposal(config: GameConfig, proposal: Proposal): GameConfig {
  return GameConfigSchema.parse(withProposal(config, proposal))
}

/**
 * Every problem of a proposals list against a default config: an option path the config does
 * not have, a value equal to the default (the proposal would play the standard rules), a result
 * the config schema rejects, a repeated id or row, and a measured effect on a proposal that
 * acts only under the other Combat model. Empty when the list is sound.
 *
 * @rule 18.1
 */
export function proposalProblems(
  proposals: readonly Proposal[],
  config: GameConfig = defaultContent.config,
): string[] {
  const problems: string[] = []
  const ids = new Set<string>()
  const rows = new Set<number>()
  for (const p of proposals) {
    if (ids.has(p.id)) problems.push(`${p.id}: repeated id`)
    if (rows.has(p.row)) problems.push(`${p.id}: repeated row ${p.row}`)
    ids.add(p.id)
    rows.add(p.row)
    const unknown = p.options.filter((o) => !hasPath(config, o.path))
    for (const o of unknown) problems.push(`${p.id}: ${o.path} is not a config key`)
    for (const o of p.options)
      if (hasPath(config, o.path) && same(valueAt(config, o.path), o.value))
        problems.push(`${p.id}: ${o.path} equals the default`)
    if (unknown.length === 0 && !GameConfigSchema.safeParse(withProposal(config, p)).success)
      problems.push(`${p.id}: the config schema rejects the result`)
    if (p.combatModel && p.combatModel !== config.combat.model && p.measured)
      problems.push(`${p.id}: measured under a Combat model it does not act under`)
    if (!p.measured && (!p.combatModel || p.combatModel === config.combat.model))
      problems.push(`${p.id}: no measured effect under the default Combat model`)
  }
  return problems
}

/** Validates the shipped proposals at startup; throws with every problem. */
function loadDefault(): readonly Proposal[] {
  const parsed = ProposalsFileSchema.safeParse(raw)
  if (!parsed.success) throw new Error(`Invalid proposals.json: ${parsed.error.message}`)
  const problems = proposalProblems(parsed.data)
  if (problems.length > 0)
    throw new Error(`Invalid proposals.json:\n  - ${problems.join('\n  - ')}`)
  return parsed.data
}

/** The validated proposals (`data/proposals.json`), in row order. */
export const defaultProposals: readonly Proposal[] = loadDefault()

/** The proposal for an `OPEN-QUESTIONS.md` row, or undefined. */
export function proposalForRow(
  row: number,
  proposals: readonly Proposal[] = defaultProposals,
): Proposal | undefined {
  return proposals.find((p) => p.row === row)
}

/** The proposals a config carries: every option of each one is set to its value. */
export function proposalsIn(
  config: unknown,
  proposals: readonly Proposal[] = defaultProposals,
): Proposal[] {
  return proposals.filter((p) => p.options.every((o) => same(valueAt(config, o.path), o.value)))
}

/**
 * What Apply sets, in plain words generated from the proposal's options: each option's /config
 * label and value (or its `sets` phrase, "Forced reveal to every 3 rounds"), then the rule as
 * the game plays it with them ("Apply sets Spawn range to 4.
 * With it: ... within 4 hexes ..."), so the exact values the bot runs used are on the page.
 *
 * @rule 18.1
 * @param proposal - the proposal.
 * @param config - the config it is applied to (normally the default config).
 * @param meta - the config metadata (labels and value phrases).
 */
export function proposalSetsText(
  proposal: Proposal,
  config: GameConfig = defaultContent.config,
  meta: ConfigMeta = defaultConfigMeta,
): string {
  const sets = proposal.options
    .map((o) => {
      const value = settingValueText(o.path, JSON.stringify(o.value), meta)
      const entry = meta[o.path]
      return entry?.sets
        ? entry.sets.replace('{value}', value)
        : `${entry?.label ?? o.path} to ${value}`
    })
    .join(' and ')
  const applied = withProposal(config, proposal)
  const lines = [
    ...new Set(proposal.options.flatMap((o) => ruleLineFor(o.path, applied, defaultContent) ?? [])),
  ]
  return lines.length > 0
    ? `Apply sets ${sets}. With it: ${lines.join(' ')}`
    : `Apply sets ${sets}.`
}

const ADVICE: Readonly<Record<Proposal['advice'], string>> = {
  'turn-on': 'turn it on',
  playtest: 'it needs a playtest',
  'keep-off': 'keep it off',
}

/** The recommendation in plain words: the loop's reading of the bot batches, not a ruling. */
export function adviceText(proposal: Proposal): string {
  const source = proposal.measured
    ? 'the bot batches'
    : 'an earlier bot batch with Exchanges Combat'
  return `Recommendation from ${source}: ${ADVICE[proposal.advice]}.`
}

/**
 * The two bots a measured line names, in plain words: what each one plays like (from the bot
 * package's `default` and `defender` policies).
 */
export const BOTS_TEXT =
  'The default bot gathers, explores and builds across the map. The defender bot stays near the base, builds its defenses next to it and fights the enemies that come for it.'

/**
 * A count under the standard rules and under the proposal, each named:
 * "standard rules 26, with the proposal 1", or "10 with or without the proposal".
 */
const change = (before: number, after: number) =>
  before === after
    ? `${before} with or without the proposal`
    : `standard rules ${before}, with the proposal ${after}`

/**
 * One bot's two batches in short sentences, every result line in one "label: standard rules N,
 * with the proposal M" shape; a stalled run is one stopped at the round cap. When more than half
 * of a batch's runs were stopped, its median is a stop round, not the round the base fell, so the
 * line says "round reached" and names that.
 */
const batchText = (bot: string, runs: number, a: Batch, b: Batch) => {
  const mostStopped = [a, b].some((batch) => batch.stalled * 2 > runs)
  const label = mostStopped ? 'median round reached' : 'median end round'
  const median = `${bot}, ${label}: ${change(a.median, b.median)}.`
  const stopped = `Runs stopped with the base still standing: ${change(a.stalled, b.stalled)}.`
  const note = mostStopped
    ? ' More than half the runs were stopped, so that median is the round a run was stopped, not the round the base fell.'
    : ''
  return `${median} ${stopped}${note}`
}

/** The measured effect in plain words, or the reason there is none. */
export function measuredText(
  proposal: Proposal,
  measured: Measured | undefined = proposal.measured,
): string {
  if (!measured)
    return 'Not measured with Engagements Combat: this option changes nothing until Combat uses Exchanges.'
  const seats = measured.seats === 1 ? 'solo' : `${measured.seats} players`
  return [
    `Measured with Engagements Combat, ${measured.runs} bot runs each, ${seats}.`,
    batchText(
      'Default bot',
      measured.runs,
      measured.bots.default.standard,
      measured.bots.default.proposal,
    ),
    batchText(
      'Defender bot',
      measured.runs,
      measured.bots.defender.standard,
      measured.bots.defender.proposal,
    ),
  ].join(' ')
}
