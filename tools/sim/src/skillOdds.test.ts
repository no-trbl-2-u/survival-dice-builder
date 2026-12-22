import { defaultContent } from '@survival/content'
import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  fireChance,
  oddsTable,
  type SkillProposal,
  SkillProposalSchema,
  skillValue,
} from './skillOdds.ts'

describe('fireChance (2.3-2.5, 7.8)', () => {
  it('1 face, 1 die, 1 roll: the face or a Star, 2 in 6', () => {
    expect(fireChance(['Sword'], 1, 1)).toBeCloseTo(2 / 6, 10)
  })

  it('1 face, 1 die, 3 rolls: 1 - (4/6)^3', () => {
    expect(fireChance(['Sword'], 1, 3)).toBeCloseTo(1 - (4 / 6) ** 3, 10)
  })

  it('more faces than dice never fire; more dice never lower the chance', () => {
    expect(fireChance(['Sword', 'Sword', 'Sword'], 2)).toBe(0)
    const cleave = [2, 3, 4, 5].map((d) => fireChance(['Sword', 'Sword'], d))
    expect([...cleave].sort((a, b) => a - b)).toEqual(cleave)
  })

  it('2 different faces fire more often than 2 of the same face (a Star helps either slot)', () => {
    expect(fireChance(['Sword', 'Wand'], 2)).toBeGreaterThan(fireChance(['Sword', 'Sword'], 2))
  })
})

describe('Skills v1 proposal (docs/design/skills-v1/skills.proposal.json)', () => {
  const file = JSON.parse(
    fs.readFileSync(
      new URL('../../../docs/design/skills-v1/skills.proposal.json', import.meta.url),
      'utf-8',
    ),
  ) as { skills: unknown[] }

  it('has 30 Skills, 10 families of 3 tiers, each valid under the proposal schema', () => {
    const skills = file.skills.map((s) => SkillProposalSchema.parse(s))
    expect(skills).toHaveLength(30)
    const families = new Set(skills.map((s) => s.family))
    expect(families.size).toBe(10)
    for (const f of families) {
      expect(skills.filter((s) => s.family === f).map((s) => s.tier)).toEqual(['I', 'II', 'III'])
    }
  })

  it('17: only Arcane Rain reuses a current id, so the "Fire Arcane Rain" milestone still works', () => {
    const ids = new Set(defaultContent.skills.map((s) => s.id))
    const skills = file.skills.map((s) => SkillProposalSchema.parse(s))
    expect(skills.filter((s) => ids.has(s.id)).map((s) => s.id)).toEqual(['arcane-rain'])
    expect(oddsTable(skills).every((r) => r.chance.every((c) => c >= 0 && c <= 1))).toBe(true)
  })
})

describe('skillValue: damage 1, guard 0.6, heal 0.8, ignored hit 0.8, plus statuses and keywords', () => {
  const skill = (over: Partial<SkillProposal>): SkillProposal =>
    SkillProposalSchema.parse({
      id: 'probe',
      name: 'Probe',
      level: 1,
      faces: ['Sword'],
      effect: { kind: 'damage', amount: 2, range: 1, target: 'one' },
      family: 'Probe',
      tier: 'I',
      keywords: [],
      adds: [],
      ...over,
    })
  const damage = (range: number, target: 'one' | 'each' = 'one') =>
    skill({ effect: { kind: 'damage', amount: 2, range, target } })

  it('range 2 adds 20%, range 3 35%, and "each" counts 2 targets', () => {
    expect(skillValue(damage(1))).toBe(2)
    expect(skillValue(damage(2))).toBe(2.4)
    expect(skillValue(damage(3))).toBe(2.7)
    expect(skillValue(damage(1, 'each'))).toBe(4)
  })

  it('guard, heal by target, and ignored hits, rounded to 1 decimal', () => {
    expect(skillValue(skill({ effect: { kind: 'guard', amount: 3 } }))).toBe(1.8)
    const heal = (who?: 'self' | 'self-or-ally' | 'each-player') =>
      skillValue(
        skill({
          effect: { kind: 'heal', amount: 5 },
          ...(who ? { healTarget: { who, within: 1 } } : {}),
        }),
      )
    expect([heal(), heal('self'), heal('self-or-ally'), heal('each-player')]).toEqual([4, 4, 5, 8])
    expect(skillValue(skill({ effect: { kind: 'ignoreHit', hits: 5 } }))).toBe(4)
  })

  it('a status counts its stacks, and 2 targets on "each" or "target-and-adjacent"; a keyword adds its value', () => {
    const poison = (on: string) => skill({ adds: [{ status: 'Poison', stacks: 2, on }] })
    expect(skillValue(poison('target'))).toBe(5)
    expect(skillValue(poison('each'))).toBe(8)
    expect(skillValue(poison('target-and-adjacent'))).toBe(8)
    expect(skillValue(skill({ keywords: ['Overkill', 'Crit'] }))).toBe(4.5)
  })
})

describe('docs/design/skills-v1/odds.json is what pnpm sim -- odds writes today', () => {
  it('every row has the same fire chances (3 rolls), value and expected value at its tier dice', () => {
    const read = (name: string): unknown =>
      JSON.parse(
        fs.readFileSync(
          new URL(`../../../docs/design/skills-v1/${name}`, import.meta.url),
          'utf-8',
        ),
      )
    const proposal = read('skills.proposal.json') as { skills: unknown[] }
    const committed = read('odds.json') as {
      id: string
      chance: number[]
      value: number
      expected: number
    }[]
    const rows = oddsTable(proposal.skills.map((s) => SkillProposalSchema.parse(s)))
    expect(rows.map((r) => [r.skill.id, r.value, r.expected])).toEqual(
      committed.map((c) => [c.id, c.value, c.expected]),
    )
    rows.forEach((r, i) => {
      r.chance.forEach((c, d) => expect(c).toBeCloseTo(committed[i]?.chance[d] ?? -1, 12))
    })
  })
})
