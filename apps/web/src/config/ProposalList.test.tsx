import { BOTS_TEXT, defaultProposals, measuredText, proposalSetsText } from '@survival/content'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ProposalList } from './ProposalList.tsx'

afterEach(cleanup)

describe('ProposalList', () => {
  it('shows each measured result as text and names it as the Apply button description', () => {
    render(<ProposalList draft={{}} onApply={() => undefined} />)
    const shown = defaultProposals.filter((p) => p.measured)
    expect(shown.length).toBeGreaterThan(0)
    for (const p of shown) {
      const button = screen.getByRole('button', { name: `Apply ${p.label}` })
      expect(button.getAttribute('title')).toBeNull()
      const id = button.getAttribute('aria-describedby')
      expect(id).toBeTruthy()
      const line = document.getElementById(id ?? '')
      expect(line?.textContent).toBe(measuredText(p))
    }
  })

  it('says what the default and defender bots play like, as each measured line names them', () => {
    render(<ProposalList draft={{}} onApply={() => undefined} />)
    expect(screen.getByText(BOTS_TEXT)).toBeTruthy()
  })

  it('says the exact value each Apply sets, generated from the proposal (critique pass 74)', () => {
    render(<ProposalList draft={{}} onApply={() => undefined} />)
    const shown = defaultProposals.filter((p) => p.measured)
    const lines = screen.getAllByTestId('proposal-sets').map((el) => el.textContent)
    expect(lines).toEqual(shown.map((p) => proposalSetsText(p)))
    const range = shown.find((p) => p.id === 'spawn-range')
    expect(range && proposalSetsText(range)).toContain('within 4 hexes')
  })

  it('names the Save config button and says new runs use the values (critique pass 89)', () => {
    render(<ProposalList draft={{}} onApply={() => undefined} />)
    const list = screen.getByTestId('config-proposal-list')
    expect(list.textContent).toContain(
      'Apply sets its values below. Choose Save config, and new runs use them.',
    )
    expect(list.textContent).not.toContain('play with it')
  })
})
