import { defaultContent } from '@survival/content'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  bottomText,
  cardLevelText,
  cardPriceText,
  CardView,
  combatSideText,
  optionText,
  topText,
} from './CardView.tsx'

const config = defaultContent.config
const card = (id: string) => defaultContent.cards.find((c) => c.id === id)!

describe('CardView', () => {
  it('shows both halves with their bands and names the active half', () => {
    render(<CardView def={card('sprint')} up="bottom" config={config} />)
    expect(screen.getByText('Top · Prepare')).toBeTruthy()
    expect(screen.getByText('Bottom · Combat')).toBeTruthy()
    expect(screen.getByText(/Active half: Combat, Reroll 2 dice/)).toBeTruthy()
  })

  it('names the price unit, currency, on a bought card (Table 8)', () => {
    const { container } = render(<CardView def={card('haul')} up="top" config={config} />)
    expect(container.textContent).toContain('Cost 3 currency')
    expect(cardPriceText(8)).toBe('Cost 8 currency')
  })

  it('prints a card level as a number, as /config does (critique pass 45)', () => {
    expect(cardLevelText(0)).toBe('Starter')
    expect(cardLevelText(2)).toBe('Level 2')
    const { container } = render(<CardView def={card('haul')} up="top" config={config} />)
    expect(container.textContent).toContain(`Level ${card('haul').level}`)
    expect(container.textContent).not.toMatch(/Level I/)
  })

  it('writes effects in plain text', () => {
    expect(topText(card('blink').top, config)).toBe('Move 5, no extra cost next to enemies')
    expect(topText(card('architect').top, config)).toBe('Build I 2 times')
    expect(topText(card('mason').top, config)).toBe('Build I, costs 1 material less')
    expect(topText(card('engineer').top, config)).toBe('Build I, costs 2 materials less')
    expect(topText({ kind: 'build', level: 1, costReduction: 1, times: 2 }, config)).toBe(
      'Build I 2 times, each costs 1 material less',
    )
    expect(topText({ kind: 'gather', amount: 2 }, config)).toBe(
      'Gather 2 on an unspent gathering node with no enemy on it (the node is spent)',
    )
    expect(bottomText({ kind: 'reroll', dice: 'all' })).toBe('Reroll all dice')
    expect(bottomText({ kind: 'reroll', dice: 1 })).toBe('Reroll 1 die')
  })
})

describe('optionText', () => {
  it('names what a Repair option gives: health (critique pass 45)', () => {
    expect(optionText({ kind: 'repair', amount: 2 })).toBe('Repair 2 health')
  })

  it('writes the Reroll and Heal options with their numbers', () => {
    expect(optionText({ kind: 'reroll', dice: 1 })).toBe('Reroll 1 die')
    expect(optionText({ kind: 'reroll', dice: 2 })).toBe('Reroll 2 dice')
    expect(optionText({ kind: 'reroll', dice: 'all' })).toBe('Reroll all dice')
    expect(optionText({ kind: 'heal', amount: 3 })).toBe('Heal 3')
  })
})

describe('effect text', () => {
  it('writes Rest, Engage and a Build level past III on the top half', () => {
    expect(topText(card('bandage').top, config)).toBe('Rest: heal 3')
    expect(topText({ kind: 'engage' }, config)).toBe('Engage')
    expect(topText({ kind: 'build', level: 4, costReduction: 0, times: 1 }, config)).toBe('Build 4')
  })

  it('writes damage, guard and heal on the bottom half with their amounts', () => {
    expect(bottomText({ kind: 'damage', amount: 2 })).toBe('+2 damage')
    expect(bottomText({ kind: 'guard', amount: 3 })).toBe('+3 guard')
    expect(bottomText({ kind: 'heal', amount: 2 })).toBe('Heal 2')
  })

  it('prints the Combat options in Combat v3 and the bottom effects otherwise', () => {
    expect(combatSideText(card('bandage'), true)).toBe('Heal 2 / Reroll 1 die')
    expect(combatSideText(card('bandage'), false)).toBe('Heal 2')
  })
})

describe('CardView faces', () => {
  it('prints the top effect and the Combat side on their halves', () => {
    const { container } = render(<CardView def={card('bandage')} up="top" config={config} />)
    const top = container.querySelector('[data-up] > div:first-child')!
    const bottom = container.querySelector('[data-up] > div:nth-child(3)')!
    expect(top.textContent).toBe('Top · PrepareBandageRest: heal 3')
    expect(bottom.textContent).toBe('Bottom · CombatHeal 2')
  })

  it('names the Prepare effect when the top half is up', () => {
    const { container } = render(<CardView def={card('bandage')} up="top" config={config} />)
    expect(container.querySelector('.visually-hidden')!.textContent).toBe(
      'Active half: Prepare, Rest: heal 3',
    )
  })

  it('prints no price on a starter card, which costs nothing (Table 8)', () => {
    const { container } = render(<CardView def={card('starter-rest')} up="top" config={config} />)
    expect(container.textContent).toContain('Starter')
    expect(container.textContent).not.toContain('Cost')
  })
})
