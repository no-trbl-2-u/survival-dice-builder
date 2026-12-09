import { z } from 'zod'

/**
 * One decided `OPEN-QUESTIONS.md` row's ruling in one line, as the heading of the row under
 * "Decided recently" (the question moves below it). No final full stop.
 */
export const RulingSchema = z.strictObject({
  row: z.number().int().positive(),
  ruling: z
    .string()
    .min(1)
    .refine((s) => !s.endsWith('.'), 'a ruling has no final full stop'),
})

/** Every ruling, one per row. */
export const RulingsFileSchema = z
  .array(RulingSchema)
  .refine((rs) => new Set(rs.map((r) => r.row)).size === rs.length, 'one ruling per row')
export type Ruling = z.infer<typeof RulingSchema>
