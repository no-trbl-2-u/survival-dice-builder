import {
  decisionsMarkdown,
  defaultConfigMeta,
  defaultContent,
  fillKit,
  KIT_BLOCKS,
  type KitFile,
  parseQuestions,
  parseUserCalls,
  rulesAsPlayedMarkdown,
} from '@survival/content'
import fs from 'node:fs'
import { describe, expect, it } from 'vitest'

const root = new URL('../../../', import.meta.url)
const read = (p: string) => fs.readFileSync(new URL(p, root), 'utf-8')

describe('docs/DECISIONS.md', () => {
  it('matches its sources (regenerate with: pnpm sim -- decisions --out docs/DECISIONS.md)', () => {
    const expected = decisionsMarkdown(
      parseQuestions(read('OPEN-QUESTIONS.md')),
      parseUserCalls(read('plan/AUDIT.md')),
      defaultContent.config,
      defaultConfigMeta,
    )
    expect(read('docs/DECISIONS.md').replace(/\r\n/g, '\n')).toBe(expected)
  })

  it('row 77 names the supply the older rule, as /config does (Spec v2 11.7 is the pool)', () => {
    const questions = read('OPEN-QUESTIONS.md')
    const row = questions.split('\n').find((line) => line.startsWith('| 77 |')) ?? ''
    expect(row).toContain('The bottom of the supply (the older rule) stays an option.')
    expect(questions).not.toContain('(the written 11.7)')
    expect(defaultConfigMeta['draft.unpicked']?.options?.supply).toContain('older rule')
  })

  it('row 72 offers Exchanges where the home page and the Play start panel do', () => {
    const questions = read('OPEN-QUESTIONS.md')
    const row = questions.split('\n').find((line) => line.startsWith('| 72 |')) ?? ''
    expect(row).toContain(
      'Exchanges stay as a playtest option on the Play start panel and the Config page.',
    )
    expect(questions).not.toContain('only as a playtest option on the Config page')
    expect(read('apps/web/src/home/HomePage.tsx')).toContain('Play start panel')
    expect(read('apps/web/src/play/StartPanel.tsx')).toContain('<option value="exchange">')
  })
})

describe('docs/playtests kit', () => {
  for (const file of Object.keys(KIT_BLOCKS) as KitFile[]) {
    it(`${file} rule blocks match the config (regenerate with: pnpm sim -- kit)`, () => {
      const text = read(`docs/playtests/${file}`).replace(/\r\n/g, '\n')
      expect(text).toBe(fillKit(file, text, defaultContent))
    })
  }
})

describe('docs/RULES-AS-PLAYED.md', () => {
  it('matches its sources (regenerate with: pnpm sim -- rules --out docs/RULES-AS-PLAYED.md)', () => {
    const expected = rulesAsPlayedMarkdown(
      read('spec/01-spec-v2-rules.md'),
      parseQuestions(read('OPEN-QUESTIONS.md')),
      defaultContent.config,
    )
    expect(read('docs/RULES-AS-PLAYED.md').replace(/\r\n/g, '\n')).toBe(expected)
  })
})
