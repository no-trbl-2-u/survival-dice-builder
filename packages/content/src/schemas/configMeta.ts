import { z } from 'zod'

/**
 * Copy for one config path: a group has a label and may add help; a field adds help and its
 * rules section.
 */
export const ConfigMetaEntrySchema = z.strictObject({
  label: z.string().min(1),
  help: z.string().min(1).optional(),
  /** The rules section (and OPEN-QUESTIONS row) the field sets, for example "6.9". */
  rule: z.string().min(1).optional(),
  /** A plain phrase for each value of a select field. */
  options: z.record(z.string(), z.string().min(1)).optional(),
  /**
   * How a proposal's Apply line names this field set to a value, with `{value}` where the value
   * goes ("Forced reveal to every {value} rounds"), for a label that does not read before
   * "to <value>". Without it the line reads "<label> to <value>".
   */
  sets: z
    .string()
    .regex(/\{value\}/, 'must hold {value}')
    .optional(),
  /** The placeholder of an empty optional number field (default "no maximum"). */
  empty: z.string().min(1).optional(),
  /**
   * The engine does not read this field: /config marks it, and changing it changes nothing.
   * `true`: not read yet (a ruling the engine may play later). `"retired"`: an older rule
   * no Combat model in this build reads, and none will.
   */
  unused: z.union([z.literal(true), z.literal('retired')]).optional(),
  /**
   * A number field's slider bounds on /config, [low, high]. A UI hint only: the schema still
   * decides what is valid, and the number box beside the slider takes any valid value.
   */
  range: z.tuple([z.number().int().nonnegative(), z.number().int().positive()]).optional(),
  /** An id field's choices on /config: the content list (or the deck presets) it names. */
  source: z.enum(['skills', 'cards', 'presets']).optional(),
  /** The engine reads this field only under this Combat model (`combat.model`). */
  combatModel: z.enum(['engage', 'exchange']).optional(),
})
export type ConfigMetaEntry = z.infer<typeof ConfigMetaEntrySchema>

/**
 * `config.meta.json`: the label, help, and rules section of every config path, keyed by the
 * dotted path (`player.maxHealth`). UI copy only; the engine never reads it.
 *
 * @rule 18.1
 */
export const ConfigMetaSchema = z.record(z.string(), ConfigMetaEntrySchema)
export type ConfigMeta = z.infer<typeof ConfigMetaSchema>
