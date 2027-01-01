import {
  BOTS_TEXT,
  defaultContent,
  defaultProposals,
  measuredText,
  proposalSetsText,
  withProposal,
  type Proposal,
} from '@survival/content'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { rowId } from '../decisions/Inline.tsx'
import styles from './ConfigPage.module.css'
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

  it('heads the group with its count and links each label to its /decisions row', () => {
    const { container } = render(<ProposalList draft={{}} onApply={() => undefined} />)
    const shown = defaultProposals.filter((p) => p.measured)
    const list = screen.getByTestId('config-proposal-list')
    expect(list.getAttribute('class')).toBe(styles.proposals)
    expect(container.querySelector('summary')?.textContent).toBe(
      `Proposals to try (${shown.length})`,
    )
    expect(screen.getByRole('link', { name: 'Decisions page' }).getAttribute('href')).toBe(
      '/decisions',
    )
    const items = [...container.querySelectorAll('li')]
    expect(items).toHaveLength(shown.length)
    shown.forEach((p, i) => {
      const item = items[i]
      const link = item?.querySelector('strong > a')
      expect(link?.textContent).toBe(p.label)
      expect(link?.getAttribute('href')).toBe(`/decisions#${rowId(p.row)}`)
      expect(item?.textContent).toContain(`${p.label}: ${p.about}`)
      const measured = document.getElementById(`proposal-measured-${p.id}`)
      expect(measured?.getAttribute('class')).toBe(styles.proposalMeasured)
    })
  })

  it('hands each Apply its own proposal', () => {
    const applied: Proposal[] = []
    render(<ProposalList draft={{}} onApply={(p) => applied.push(p)} />)
    const shown = defaultProposals.filter((p) => p.measured)
    for (const p of shown) fireEvent.click(screen.getByRole('button', { name: `Apply ${p.label}` }))
    expect(applied.map((p) => p.id)).toEqual(shown.map((p) => p.id))
  })

  it('says a proposal the draft carries is in this config, and offers Apply for the rest', () => {
    const shown = defaultProposals.filter((p) => p.measured)
    const [carried, ...rest] = shown
    if (!carried) throw new Error('no measured proposal')
    const { container } = render(
      <ProposalList
        draft={withProposal(defaultContent.config, carried)}
        onApply={() => undefined}
      />,
    )
    const items = [...container.querySelectorAll('li')]
    expect(items[0]?.querySelector('em')?.textContent).toBe('In this config.')
    expect(items[0]?.querySelector('button')).toBeNull()
    expect(screen.queryByRole('button', { name: `Apply ${carried.label}` })).toBeNull()
    expect(screen.getAllByText('In this config.')).toHaveLength(1)
    for (const p of rest)
      expect(screen.getByRole('button', { name: `Apply ${p.label}` })).toBeTruthy()
  })
})
