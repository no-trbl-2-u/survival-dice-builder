import {
  changedFields,
  combatModelNote,
  configRuleNote,
  defaultConfigMeta,
  defaultContent,
  GameConfigSchema,
  openQuestions,
  parseQuestions,
  READING_REF,
  resetConfirmQuestion,
  ruleLineFor,
  sundialDayText,
  withProposal,
  type GameConfig,
  type Proposal,
} from '@survival/content'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import questionsMd from '../../../../OPEN-QUESTIONS.md?raw'
import { Inline, rowId, rulesUrl } from '../decisions/Inline.tsx'
import { readAutosave } from '../play/exportRun.ts'
import { useClient } from '../useClient.ts'
import { ConfigChanges } from './ConfigChanges.tsx'
import styles from './ConfigPage.module.css'
import { ProposalList } from './ProposalList.tsx'
import {
  browserStorage,
  isDirty,
  loadConfig,
  resetConfig,
  saveConfig,
  type ConfigProblem,
  type KeyValue,
} from './configStore.ts'

/** Minimal view of a Zod 4 schema node, enough to pick an input. */
type SchemaNode = Readonly<{
  def: Readonly<{ type: string; element?: SchemaNode; innerType?: SchemaNode }>
  shape?: Readonly<Record<string, SchemaNode>>
  options?: readonly string[]
  unwrap?: () => SchemaNode
}>

type Path = readonly (string | number)[]

/** Reads a value at a path. */
export function getAt(value: unknown, path: Path): unknown {
  return path.reduce<unknown>(
    (v, k) => (v as Record<string | number, unknown> | undefined)?.[k],
    value,
  )
}

/** Returns a copy of `value` with `path` set to `next`. */
export function setAt(value: unknown, path: Path, next: unknown): unknown {
  const [head, ...rest] = path
  if (head === undefined) return next
  if (Array.isArray(value)) {
    return value.map((v: unknown, i) => (i === head ? setAt(v, rest, next) : v))
  }
  const node = (value ?? {}) as Record<string | number, unknown>
  return { ...node, [head]: setAt(node[head], rest, next) }
}

/** "maxHealth" -> "max health": the label when a path has no metadata. */
const human = (key: string | number) =>
  String(key)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()

/** The field id on the page for a path (`cfg-player-maxHealth`); /decisions links to it. */
export const fieldId = (path: Path | string) =>
  `cfg-${(typeof path === 'string' ? path.split('.') : path).join('-')}`

/** The smallest value a number field takes: 0 when the schema allows 0, else 1. */
export function numberMin(schema: Readonly<{ safeParse: (v: unknown) => { success: boolean } }>) {
  return schema.safeParse(0).success ? 0 : 1
}

/** The draft as a valid config, parsed once per draft (null while it has problems). */
const parsed = new WeakMap<object, GameConfig | null>()
function validDraft(draft: unknown): GameConfig | null {
  if (typeof draft !== 'object' || draft === null) return null
  if (!parsed.has(draft)) {
    const result = GameConfigSchema.safeParse(draft)
    parsed.set(draft, result.success ? result.data : null)
  }
  return parsed.get(draft) ?? null
}

/** The draft's Combat model; a draft without a valid one plays the default config's. */
export function draftCombatModel(draft: unknown): GameConfig['combat']['model'] {
  const model = getAt(draft, ['combat', 'model'])
  return model === 'engage' || model === 'exchange' ? model : defaultContent.config.combat.model
}

/** The rule phrase a field sets, with the draft's values (from `ruleText`), or null. */
export function liveRuleLine(path: Path, draft: unknown): string | null {
  const config = validDraft(draft)
  return config ? ruleLineFor(path.join('.'), config, defaultContent) : null
}

type FieldProps = Readonly<{
  schema: SchemaNode
  value: unknown
  path: Path
  /** The whole draft config, for choices that come from it (the deck presets). */
  draft: unknown
  problems: ReadonlyMap<string, readonly string[]>
  onChange: (path: Path, next: unknown) => void
}>

/** The choices an id field offers, from the content list (or the draft's presets) it names. */
function choicesFor(
  source: string | undefined,
  draft: unknown,
): readonly (readonly [string, string])[] {
  if (source === 'skills') return defaultContent.skills.map((s) => [s.id, s.name] as const)
  if (source === 'cards') return defaultContent.cards.map((c) => [c.id, c.name] as const)
  if (source === 'presets') {
    const presets = (getAt(draft, ['deck', 'presets']) ?? []) as readonly Preset[]
    return presets.map((p, i) => [p.id, presetName(p, i)] as const)
  }
  return []
}

/** A select of choices; a value no longer among them (a renamed preset) is kept and flagged. */
function ChoiceSelect(
  props: Readonly<{
    choices: readonly (readonly [string, string])[]
    value: string
    onChange: (next: string) => void
    a11y: Record<string, unknown>
  }>,
) {
  const known = props.choices.some(([id]) => id === props.value)
  return (
    <select {...props.a11y} value={props.value} onChange={(e) => props.onChange(e.target.value)}>
      {known ? null : <option value={props.value}>{props.value} (missing)</option>}
      {props.choices.map(([id, name]) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </select>
  )
}

/** A slider and a number box for one number; the box takes any value, the slider its range. */
function NumberControl(
  props: Readonly<{
    a11y: Record<string, unknown>
    label: string
    value: unknown
    min: number
    range: readonly [number, number]
    off?: string
    onChange: (next: unknown) => void
  }>,
) {
  const n = typeof props.value === 'number' ? props.value : null
  const [low, high] = [Math.min(props.range[0], n ?? Infinity), Math.max(props.range[1], n ?? 0)]
  return (
    <div className={styles.numberRow}>
      <input
        type="range"
        className={styles.slider}
        aria-label={`${props.label} slider`}
        min={Math.max(low, props.min)}
        max={high}
        step={1}
        disabled={n === null}
        value={n ?? Math.max(low, props.min)}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
      <input
        {...props.a11y}
        type="number"
        min={props.min}
        placeholder={props.off}
        value={props.value === null ? '' : String(props.value)}
        onChange={(e) => {
          const raw = e.target.value
          if (raw.trim() === '') props.onChange(props.off === undefined ? raw : null)
          else props.onChange(Number(raw))
        }}
      />
    </div>
  )
}

/** One config field, chosen from its schema and metadata. */
/** The rule readings /decisions lists: a rules note cites only these. */
const listedReadings = new Set(openQuestions(parseQuestions(questionsMd)).map((q) => q.number))

/** A field's rules note, each rule reading it cites linked to that reading on /decisions. */
function RuleNote({ rule }: Readonly<{ rule: string }>) {
  return configRuleNote(rule, listedReadings)
    .split(READING_REF)
    .map((part, i) =>
      i % 2 === 0 ? (
        part
      ) : (
        <span key={i}>
          {part.replace(/[\d, ]+$/, ' ')}
          {part
            .replace(/^\D+/, '')
            .split(', ')
            .map((n, j) => (
              <span key={n}>
                {j > 0 ? ', ' : null}
                <a href={`/decisions#${rowId(Number(n))}`}>{n}</a>
              </span>
            ))}
        </span>
      ),
    )
}

/**
 * The legend text of a settings group. Each section is a heading too (h2, a
 * nested group h3), so a screen reader can jump between the sections by
 * heading; the root "Rules" group stays plain text under the page's h1.
 */
export function groupHeading(depth: number, label: string): ReactNode {
  if (depth === 0) return label
  const Heading = depth === 1 ? 'h2' : 'h3'
  return <Heading className={styles.groupHeading}>{label}</Heading>
}

/** Whether a schema node renders as a settings group (a fieldset with a heading). */
function isGroup(schema: SchemaNode): boolean {
  const type = schema.def.type
  if ((type === 'default' || type === 'optional') && schema.def.innerType) {
    return isGroup(schema.def.innerType)
  }
  return type === 'object' && schema.shape !== undefined
}

/**
 * The page's sections (each h2 group under the root) in render order, with the
 * id of each section's fieldset, for the "On this page" list (critique pass 88).
 */
export function sectionLinks(root: SchemaNode): readonly Readonly<{ id: string; label: string }>[] {
  return fieldOrder(root.shape ?? {})
    .filter(([, child]) => isGroup(child))
    .map(([key]) => ({ id: fieldId([key]), label: defaultConfigMeta[key]?.label ?? human(key) }))
}

/**
 * The order a group's children render in: its own fields first, then its
 * nested groups, each in schema order. A field after a group would sit under
 * that group's heading in the heading outline (the root-level miniature limit
 * read as an Experience setting, critique pass 69).
 */
export function fieldOrder(
  shape: Readonly<Record<string, SchemaNode>>,
): readonly (readonly [string, SchemaNode])[] {
  const entries = Object.entries(shape)
  return [
    ...entries.filter(([, child]) => !isGroup(child)),
    ...entries.filter(([, child]) => isGroup(child)),
  ]
}

function Field({ schema, value, path, draft, problems, onChange }: FieldProps): ReactNode {
  const id = fieldId(path)
  const meta = path.length > 0 ? defaultConfigMeta[path.join('.')] : undefined
  const label = meta?.label ?? (path.length > 0 ? human(path.at(-1) ?? '') : 'Rules')
  const type = schema.def.type
  if ((type === 'default' || type === 'optional') && schema.def.innerType) {
    return (
      <Field
        schema={schema.def.innerType}
        value={value}
        path={path}
        draft={draft}
        problems={problems}
        onChange={onChange}
      />
    )
  }
  if (type === 'object' && schema.shape) {
    return (
      <fieldset
        id={path.length === 1 ? id : undefined}
        className={styles.group}
        aria-describedby={meta?.help ? `${id}-help` : undefined}
      >
        <legend>{groupHeading(path.length, label)}</legend>
        {meta?.help ? (
          <p id={`${id}-help`} className={styles.groupHelp}>
            <Inline text={meta.help} />
          </p>
        ) : null}
        {fieldOrder(schema.shape).map(([key, child]) => (
          <Field
            key={key}
            schema={child}
            value={getAt(value, [key])}
            path={[...path, key]}
            draft={draft}
            problems={problems}
            onChange={onChange}
          />
        ))}
      </fieldset>
    )
  }
  const errors = problems.get(path.join('.')) ?? []
  const live = liveRuleLine(path, draft)
  const helpId = `${id}-help`
  const errorId = `${id}-error`
  const labelId = `${id}-label`
  const a11y = {
    id,
    'aria-describedby': errors.length > 0 ? `${helpId} ${errorId}` : helpId,
    'aria-invalid': errors.length > 0 ? true : undefined,
  }
  /** A control group (several inputs) is named by the row label instead of `for`. */
  const groupA11y = {
    id,
    role: 'group',
    tabIndex: -1,
    'aria-labelledby': labelId,
    'aria-describedby': a11y['aria-describedby'],
  }
  const row = (input: ReactNode, grouped = false) => (
    <div className={styles.field}>
      {grouped ? (
        <span id={labelId} className={styles.label}>
          {label}
        </span>
      ) : (
        <label id={labelId} htmlFor={id} className={styles.label}>
          {label}
        </label>
      )}
      {input}
      <p id={helpId} className={styles.help}>
        {meta?.help}
        {meta?.unused ? (
          <strong className={styles.unused}>
            {' '}
            {meta.unused === 'retired'
              ? 'No longer used by the engine: changing it changes nothing.'
              : 'Not used by the engine yet: changing it changes nothing.'}
          </strong>
        ) : null}
        {meta?.combatModel ? (
          <strong className={styles.unused} data-testid="combat-model">
            {' '}
            {combatModelNote(meta.combatModel, draftCombatModel(draft))}
          </strong>
        ) : null}
        {meta?.rule ? (
          <span className={styles.rule}>
            {' '}
            <RuleNote rule={meta.rule} />
          </span>
        ) : null}
        {live ? <span className={styles.live}> With these values: {live}</span> : null}
      </p>
      {errors.length > 0 ? (
        <p id={errorId} className={styles.error}>
          {errors.join(' ')}
        </p>
      ) : null}
    </div>
  )
  const set = (next: unknown) => onChange(path, next)

  // Numbers: a slider over the metadata range, and a number box for exact values.
  const inner = type === 'nullable' ? schema.unwrap?.() : undefined
  if (type === 'number' || inner?.def.type === 'number') {
    const node = (inner ?? schema) as never
    const min = numberMin(node)
    const range = meta?.range ?? [min, Math.max(10, Number(value) * 2 || 10)]
    if (!inner) {
      return row(
        <NumberControl
          a11y={a11y}
          label={label}
          value={value}
          min={min}
          range={range}
          onChange={set}
        />,
      )
    }
    // An optional limit: a toggle turns it on (at the low end of its range) or off.
    const on = value !== null
    return row(
      <div className={styles.numberRow}>
        <label className={styles.toggle}>
          <input
            type="checkbox"
            checked={on}
            aria-label={`${label}: use a limit`}
            onChange={(e) => set(e.target.checked ? Math.max(range[0], min) : null)}
          />
          <span aria-hidden="true">{on ? 'On' : (meta?.empty ?? 'Off')}</span>
        </label>
        <NumberControl
          a11y={a11y}
          label={label}
          value={value}
          min={min}
          range={range}
          off={meta?.empty ?? 'no maximum'}
          onChange={set}
        />
      </div>,
    )
  }
  if (type === 'boolean') {
    return row(
      <span className={styles.toggle}>
        <input
          {...a11y}
          type="checkbox"
          checked={value === true}
          onChange={(e) => set(e.target.checked)}
        />
        <span aria-hidden="true">{value === true ? 'On' : 'Off'}</span>
      </span>,
    )
  }
  if (type === 'enum' && schema.options) {
    return row(
      <select {...a11y} value={String(value)} onChange={(e) => set(e.target.value)}>
        {schema.options.map((o) => (
          <option key={o} value={o}>
            {meta?.options?.[o] ?? o}
          </option>
        ))}
      </select>,
    )
  }
  // Ids: a select of what exists, so a typo cannot reach a run.
  if (type === 'string' && meta?.source) {
    return row(
      <ChoiceSelect
        a11y={a11y}
        choices={choicesFor(meta.source, draft)}
        value={String(value)}
        onChange={set}
      />,
    )
  }
  if (type === 'string') {
    return row(
      <input {...a11y} type="text" value={String(value)} onChange={(e) => set(e.target.value)} />,
    )
  }
  const element = schema.def.element
  const list = Array.isArray(value) ? (value as unknown[]) : []
  // A set of ids (the starter Skills): a toggle for each one that exists, in content order.
  if (type === 'array' && element?.def.type === 'string' && meta?.source) {
    const chosen = new Set(list.map(String))
    const choices = choicesFor(meta.source, draft)
    return row(
      <div {...groupA11y} className={styles.chips}>
        {choices.map(([choice, name]) => (
          <label key={choice} className={styles.chip}>
            <input
              type="checkbox"
              checked={chosen.has(choice)}
              onChange={(e) =>
                set(
                  e.target.checked
                    ? choices.map(([c]) => c).filter((c) => c === choice || chosen.has(c))
                    : list.filter((c) => c !== choice),
                )
              }
            />
            {name}
          </label>
        ))}
      </div>,
      true,
    )
  }
  // A fixed list of enum values: an order (every value once) gets up/down buttons; anything
  // else (the faces of a die) gets a select per item.
  if (type === 'array' && element?.def.type === 'enum' && element.options) {
    const options = element.options
    const phrase = (o: string) => {
      const text = meta?.options?.[o] ?? human(o)
      return text.charAt(0).toUpperCase() + text.slice(1)
    }
    const isOrder = list.length === options.length && new Set(list).size === options.length
    if (isOrder) {
      const move = (i: number, by: number) => {
        const next = [...list]
        ;[next[i], next[i + by]] = [next[i + by], next[i]]
        set(next)
      }
      return row(
        <ol {...groupA11y} className={styles.order}>
          {list.map((item, i) => (
            <li key={String(item)}>
              <span className={styles.orderName}>
                {i + 1}. {phrase(String(item))}
              </span>
              <button
                type="button"
                aria-label={`Move ${phrase(String(item))} up`}
                disabled={i === 0}
                onClick={() => move(i, -1)}
              >
                ▲
              </button>
              <button
                type="button"
                aria-label={`Move ${phrase(String(item))} down`}
                disabled={i === list.length - 1}
                onClick={() => move(i, 1)}
              >
                ▼
              </button>
            </li>
          ))}
        </ol>,
        true,
      )
    }
    return row(
      <div {...groupA11y} className={styles.faces}>
        {list.map((item, i) => (
          <select
            key={i}
            aria-label={`${label}, ${i + 1}`}
            value={String(item)}
            onChange={(e) => set(list.map((v, j) => (j === i ? e.target.value : v)))}
          >
            {options.map((o) => (
              <option key={o} value={o}>
                {phrase(o)}
              </option>
            ))}
          </select>
        ))}
      </div>,
      true,
    )
  }
  // A list of numbers (milestone rounds): typed, comma-separated, checked on save.
  if (type === 'array' && element?.def.type === 'number') {
    return row(
      <input
        {...a11y}
        type="text"
        inputMode="numeric"
        defaultValue={list.join(', ')}
        onBlur={(e) =>
          set(
            e.target.value
              .split(',')
              .map((x) => x.trim())
              .filter((x) => x !== '')
              .map(Number),
          )
        }
      />,
    )
  }
  // The deck presets: an editor whose cards come from the card list.
  if (path.join('.') === 'deck.presets') {
    return row(
      <PresetsEditor groupA11y={groupA11y} value={list as Preset[]} onChange={set} />,
      true,
    )
  }
  // The Sundial days (Event Calendar experiment): a row of fields for each day.
  if (path.join('.') === 'calendar.sundial.days') {
    return row(
      <SundialDaysEditor groupA11y={groupA11y} value={list as SundialDay[]} onChange={set} />,
      true,
    )
  }
  // Anything else: edit as JSON, checked on save.
  return row(
    <textarea
      {...a11y}
      rows={6}
      defaultValue={JSON.stringify(value, null, 2)}
      onBlur={(e) => {
        try {
          set(JSON.parse(e.target.value))
        } catch {
          set(e.target.value)
        }
      }}
    />,
  )
}

type Preset = { id: string; handSize: number; cards: { card: string; quantity: number }[] }

type SundialDay = {
  name: string
  grunts: number
  elites: number
  extraElites: number
  boon: 'none' | 'respite' | 'harvest'
}

const BOONS: readonly (readonly [SundialDay['boon'], string])[] = [
  ['none', 'No boon'],
  ['respite', 'Respite (heal and repair)'],
  ['harvest', 'Harvest (spent nodes work again)'],
]

/**
 * Sundial days, in order: each day's caption (its place, name and what sets it apart), then its
 * name, grunts at each spawn node, elites at each elite spawn node, extra elites and boon, each
 * under a visible label (critique pass 86).
 */
export function SundialDaysEditor(
  props: Readonly<{
    groupA11y: Record<string, unknown>
    value: readonly SundialDay[]
    onChange: (next: SundialDay[]) => void
  }>,
) {
  const update = (d: number, next: Partial<SundialDay>) =>
    props.onChange(props.value.map((day, i) => (i === d ? { ...day, ...next } : day)))
  const asCount = (raw: string) => (raw.trim() === '' ? (raw as unknown as number) : Number(raw))
  const counts = [
    ['grunts', 'Grunts at each spawn node'],
    ['elites', 'Elites at each elite spawn node'],
    ['extraElites', 'Extra elites'],
  ] as const
  return (
    <ol {...props.groupA11y} className={styles.presets}>
      {props.value.map((day, d) => (
        <li key={d} className={styles.presetHead}>
          <span className={styles.dayName}>
            Day {d + 1}: {sundialDayText(day)}
          </span>
          <label>
            Name
            <input
              type="text"
              aria-label={`Day ${d + 1}: name`}
              value={day.name}
              onChange={(e) => update(d, { name: e.target.value })}
            />
          </label>
          {counts.map(([key, words]) => (
            <label key={key}>
              {words}
              <input
                type="number"
                min={0}
                aria-label={`Day ${d + 1}: ${words.toLowerCase()}`}
                value={String(day[key])}
                onChange={(e) => update(d, { [key]: asCount(e.target.value) })}
              />
            </label>
          ))}
          <label>
            Boon
            <select
              aria-label={`Day ${d + 1}: boon`}
              value={day.boon}
              onChange={(e) => update(d, { boon: e.target.value as SundialDay['boon'] })}
            >
              {BOONS.map(([id, words]) => (
                <option key={id} value={id}>
                  {words}
                </option>
              ))}
            </select>
          </label>
        </li>
      ))}
    </ol>
  )
}

/** A deck size in words: "10 cards", "1 card". */
export function cardCount(size: number): string {
  return `${size} ${size === 1 ? 'card' : 'cards'}`
}

/** A deck preset by its place in the list and its deck: "Preset 2: 10 cards, hand of 5", "1 card". */
export function presetName(preset: Preset, index: number): string {
  const size = (preset.cards ?? []).reduce((n, c) => n + (Number(c.quantity) || 0), 0)
  return `Preset ${index + 1}: ${cardCount(size)}, hand of ${preset.handSize}`
}

/** Deck presets: each one's id, hand size, and cards (picked from the card list) with quantities. */
function PresetsEditor(
  props: Readonly<{
    groupA11y: Record<string, unknown>
    value: readonly Preset[]
    onChange: (next: Preset[]) => void
  }>,
) {
  const cards = choicesFor('cards', null)
  const update = (p: number, next: Partial<Preset>) =>
    props.onChange(props.value.map((preset, i) => (i === p ? { ...preset, ...next } : preset)))
  const asCount = (raw: string) => (raw.trim() === '' ? (raw as unknown as number) : Number(raw))
  return (
    <div {...props.groupA11y} className={styles.presets}>
      {props.value.map((preset, p) => {
        const size = preset.cards.reduce((n, c) => n + (Number(c.quantity) || 0), 0)
        return (
          <section key={p} className={styles.preset} aria-label={`Preset ${p + 1}`}>
            <div className={styles.presetHead}>
              <label>
                Id
                <input
                  type="text"
                  aria-describedby={`preset-${p}-id-help`}
                  value={preset.id}
                  onChange={(e) => update(p, { id: e.target.value })}
                />
              </label>
              <span className={styles.presetSize}>Deck: {cardCount(size)}</span>
              <label>
                Cards in hand
                <input
                  type="number"
                  min={1}
                  value={String(preset.handSize)}
                  onChange={(e) => update(p, { handSize: asCount(e.target.value) })}
                />
              </label>
              <button
                type="button"
                disabled={props.value.length === 1}
                onClick={() => props.onChange(props.value.filter((_, i) => i !== p))}
              >
                Remove preset {p + 1}
              </button>
            </div>
            <p id={`preset-${p}-id-help`} className={styles.presetHelp}>
              Id: a short name for this preset. Saved configs use it to find the preset.
            </p>
            <ul className={styles.presetCards}>
              {preset.cards.map((entry, i) => (
                <li key={i}>
                  <ChoiceSelect
                    a11y={{ 'aria-label': `Preset ${p + 1}: card ${i + 1}` }}
                    choices={cards}
                    value={entry.card}
                    onChange={(card) =>
                      update(p, {
                        cards: preset.cards.map((c, j) => (j === i ? { ...c, card } : c)),
                      })
                    }
                  />
                  <input
                    type="number"
                    min={1}
                    aria-label={`Preset ${p + 1}: card ${i + 1} quantity`}
                    value={String(entry.quantity)}
                    onChange={(e) =>
                      update(p, {
                        cards: preset.cards.map((c, j) =>
                          j === i ? { ...c, quantity: asCount(e.target.value) } : c,
                        ),
                      })
                    }
                  />
                  <button
                    type="button"
                    aria-label={`Remove card ${i + 1} from preset ${p + 1}`}
                    disabled={preset.cards.length === 1}
                    onClick={() => update(p, { cards: preset.cards.filter((_, j) => j !== i) })}
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() =>
                update(p, { cards: [...preset.cards, { card: cards[0]?.[0] ?? '', quantity: 1 }] })
              }
            >
              Add card
            </button>
          </section>
        )
      })}
      <button
        type="button"
        onClick={() => {
          const last = props.value.at(-1)
          const ids = new Set(props.value.map((x) => x.id))
          let n = props.value.length + 1
          while (ids.has(`preset-${n}`)) n++
          props.onChange([
            ...props.value,
            { id: `preset-${n}`, handSize: last?.handSize ?? 5, cards: last?.cards ?? [] },
          ])
        }}
      >
        Add preset
      </button>
    </div>
  )
}

/** Groups problems by field path. */
function byField(problems: readonly ConfigProblem[]): Map<string, string[]> {
  const map = new Map<string, string[]>()
  for (const p of problems) map.set(p.path, [...(map.get(p.path) ?? []), p.message])
  return map
}

/**
 * `/config`: every config value (rules numbers, section 18 options, designer rulings) as a form
 * generated from the schema, with a label, help, and rules section for each field from
 * `config.meta.json`. Saved in this browser; new runs on /play use it.
 */
export function ConfigPage() {
  const client = useClient()
  // The build renders the defaults; once in the browser the form mounts again with the saved
  // config (a key change resets every field's state to it).
  return (
    <ConfigForm key={client ? 'saved' : 'defaults'} store={client ? browserStorage() : undefined} />
  )
}

/** The /config form over a store (none: the defaults, as the build renders them). */
function ConfigForm({ store }: Readonly<{ store: KeyValue | undefined }>) {
  const [loaded] = useState(() => loadConfig(store))
  const [saved, setSaved] = useState<unknown>(loaded.config)
  const [draft, setDraft] = useState<unknown>(loaded.config)
  const [version, setVersion] = useState(0)
  const [message, setMessage] = useState<string | null>(loaded.error)
  const [problems, setProblems] = useState<ConfigProblem[]>([])
  const [confirming, setConfirming] = useState(false)
  const [updatedNotice, setUpdatedNotice] = useState<readonly string[]>(loaded.updated)
  const [resumable] = useState(() => readAutosave(store))
  const leaving = useRef(false)
  const dirty = isDirty(draft, saved)
  const onChange = (path: Path, next: unknown) => {
    setDraft((d: unknown) => setAt(d, path, next))
    setMessage(null)
  }
  // A link such as /config#cfg-rulings-enemiesPerHex (from /decisions) lands on that field.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id.startsWith('cfg-')) return
    const field = document.getElementById(id)
    field?.scrollIntoView({ block: 'center' })
    field?.focus()
  }, [])
  // Leaving the page (nav links are full page loads) with unsaved edits asks first.
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => {
      if (!leaving.current) e.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  /** Saves the draft; true when it was valid and is saved. */
  const save = (): boolean => {
    const errors = saveConfig(store, draft)
    setProblems(errors)
    if (errors.length === 0) setSaved(draft)
    setMessage(
      errors.length === 0
        ? 'Saved. New runs on the Play page use this config.'
        : `Not saved: ${errors.length === 1 ? '1 field needs' : `${errors.length} fields need`} a fix.`,
    )
    return errors.length === 0
  }
  /** Off to /play: unsaved edits are saved first; a field that needs a fix keeps you here. */
  const play = (href: string) => {
    if (dirty && !save()) return
    leaving.current = true
    window.location.assign(href)
  }
  const reset = () => {
    resetConfig(store)
    setDraft(defaultContent.config)
    setSaved(defaultContent.config)
    setVersion((v) => v + 1)
    setProblems([])
    setConfirming(false)
    setUpdatedNotice([])
    setMessage('Reset to the standard rules.')
  }
  /** Sets a proposal's values in the draft; the player saves as usual. */
  const applyProposal = (proposal: Proposal) => {
    setDraft((d: unknown) => withProposal(d, proposal))
    setVersion((v) => v + 1)
    setMessage(`Applied the proposal ${proposal.label}. Choose Save config to use it in new runs.`)
  }
  const fields = byField(problems)
  return (
    <div className={styles.page}>
      <p>
        Change most rule values and options for playtests. Each field names its section of the{' '}
        <a href={rulesUrl}>written rules</a> (on GitHub). The config is saved in this browser only.
        A run keeps the config it started with.
      </p>
      <ConfigChanges
        config={saved}
        changes={changedFields(saved, defaultContent.config)}
        updated={updatedNotice}
        lead="New runs use"
      />
      <ProposalList draft={draft} onApply={applyProposal} />
      <nav aria-labelledby="cfg-sections" className={styles.sections}>
        <p id="cfg-sections">On this page:</p>
        <ul>
          {sectionLinks(GameConfigSchema as unknown as SchemaNode).map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>
      {problems.length > 0 ? (
        <div className={styles.problems} role="alert" aria-labelledby="cfg-problems">
          <p id="cfg-problems">These fields need a fix before the config can be saved:</p>
          <ul>
            {[...fields.keys()].map((path) => (
              <li key={path}>
                <a href={`#${fieldId(path)}`}>{defaultConfigMeta[path]?.label ?? path}</a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <form key={version} onSubmit={(e) => e.preventDefault()} aria-label="Config">
        <Field
          schema={GameConfigSchema as unknown as SchemaNode}
          value={draft as GameConfig}
          path={[]}
          draft={draft}
          problems={fields}
          onChange={onChange}
        />
      </form>
      <div className={styles.bar} data-testid="config-bar">
        {confirming ? (
          <div className={styles.actions} role="group" aria-labelledby="config-reset-question">
            <span id="config-reset-question">{resetConfirmQuestion()}</span>
            <button type="button" onClick={reset}>
              Yes, reset every value
            </button>
            <button type="button" onClick={() => setConfirming(false)}>
              Keep my values
            </button>
          </div>
        ) : (
          <div className={styles.actions}>
            <button type="button" className="brass" onClick={save}>
              Save config
            </button>
            <button type="button" onClick={() => setConfirming(true)}>
              Reset to the standard rules
            </button>
            <span className={styles.playActions} role="group" aria-label="Play">
              {resumable ? (
                <button type="button" onClick={() => play('/play?resume')}>
                  Resume saved run (round {resumable.state.round})
                </button>
              ) : null}
              {/* The Play page's start panel picks the player count and seed, so co-op and a raised
                  Fewest players both start from here (critique pass 33). */}
              <button type="button" className="brass" onClick={() => play('/play')}>
                Start a run
              </button>
            </span>
          </div>
        )}
        <p role="status" className={styles.status}>
          {message ?? (dirty ? 'Unsaved changes.' : null)}
        </p>
      </div>
    </div>
  )
}
