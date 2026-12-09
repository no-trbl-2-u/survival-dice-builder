import raw from '../data/rulings.json' with { type: 'json' }
import { RulingsFileSchema } from './schemas/rulings.ts'

/**
 * The one-line ruling of each decided row that has one, by row number. "Decided recently" leads
 * each item with it; a row without one keeps its question as the heading.
 */
export const decidedRulings: ReadonlyMap<number, string> = new Map(
  RulingsFileSchema.parse(raw).map((r) => [r.row, r.ruling]),
)
