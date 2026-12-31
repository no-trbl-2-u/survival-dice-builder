import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const CSS = fs.readFileSync(path.join(here, 'Play.module.css'), 'utf-8')

describe('/play phone breakpoint', () => {
  const widths = [...CSS.matchAll(/@media[^{]*max-width:\s*(\d+)px/g)].map((m) => Number(m[1]))

  it('switches the board layout and the engagement modal at one width', () => {
    expect(widths.length).toBeGreaterThan(1)
    expect(new Set(widths)).toEqual(new Set([760]))
  })

  it('puts the board in one column at the phone breakpoint', () => {
    expect(CSS).toMatch(
      /@media \(max-width: 760px\) \{\s*\.layout \{\s*grid-template-columns: minmax\(0, 1fr\);/,
    )
  })
})
