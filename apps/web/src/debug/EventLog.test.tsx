import type { GameEvent } from '@survival/engine'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EventLog, ruleTag, showValue } from './EventLog.tsx'

describe('showValue', () => {
  it('shows hexes as (q,r), lists with "/", and other objects as JSON', () => {
    expect(showValue({ q: 2, r: -1 })).toBe('(2,-1)')
    expect(
      showValue([
        { q: 0, r: 0 },
        { q: 1, r: 0 },
      ]),
    ).toBe('(0,0)/(1,0)')
    expect(showValue({ a: 1 })).toBe('{"a":1}')
    expect(showValue(3)).toBe('3')
  })

  it('shows a null value (an enemy move with no target) as "null"', () => {
    expect(showValue(null)).toBe('null')
  })

  it('shows an object with q and r as a hex only when they are numbers and its only keys', () => {
    expect(showValue({ q: 1, r: 2, s: -3 })).toBe('{"q":1,"r":2,"s":-3}')
    expect(showValue({ q: 1, r: '2' })).toBe('{"q":1,"r":"2"}')
    expect(showValue({ q: '1', r: 2 })).toBe('{"q":"1","r":2}')
  })
})

describe('ruleTag', () => {
  it('keeps a rules section number and puts any other tag in words', () => {
    expect(ruleTag('7.8')).toBe('7.8')
    expect(ruleTag('7.8, Table 9')).toBe('7.8, Table 9')
    expect(ruleTag('Combat v3')).toBe('not in the written rules')
    expect(ruleTag('Draft pool (designer 2026-10-09)')).toBe('not in the written rules')
  })
})

describe('EventLog', () => {
  const events = [
    { type: 'cardsDrawn', rule: '7.2', player: 'p1', cards: ['c1', 'c2'] },
    {
      type: 'enemyMoved',
      rule: 'Combat v3',
      enemy: 'e3',
      from: { q: 2, r: 0 },
      to: { q: 1, r: 0 },
      target: null,
    },
  ] as unknown as GameEvent[]

  it('counts the events in its heading', () => {
    const { container } = render(<EventLog events={events} />)
    expect(container.querySelector('h2')?.textContent).toBe('Event log (2)')
  })

  it('shows each event as its rule tag, type and payload, without repeating type or rule', () => {
    const { container } = render(<EventLog events={events} />)
    const lines = [...container.querySelectorAll('li')].map((li) => li.textContent)
    expect(lines).toEqual([
      '[7.2] cardsDrawn player=p1 cards=c1/c2',
      '[not in the written rules] enemyMoved enemy=e3 from=(2,0) to=(1,0) target=null',
    ])
  })
})
