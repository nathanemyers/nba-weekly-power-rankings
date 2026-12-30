import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import DraftPane from './DraftPane'

vi.mock('data/draft-classes', async () => {
  const { DRAFT_CLASS, mockDraftClassModule } =
    await import('test/draftClassFixtures')
  return mockDraftClassModule({ 2009: DRAFT_CLASS, 2010: new Error('offline') })
})

async function renderPane(year = 2009) {
  await act(async () => {
    render(
      <MemoryRouter>
        <DraftPane year={year} />
      </MemoryRouter>
    )
  })
}

const row = (name: string) => within(screen.getByText(name).closest('tr')!)
const names = (list: HTMLElement) =>
  within(list)
    .getAllByRole('img')
    .map((img) => img.getAttribute('alt'))

afterEach(cleanup)

describe('DraftPane', () => {
  it('lists each round in pick order with the drafting team at the time', async () => {
    await renderPane()
    expect(
      screen.getByRole('heading', { name: '2009 NBA Draft' })
    ).toBeInTheDocument()
    const first = screen.getByRole('table', { name: 'Round 1' })
    const second = screen.getByRole('table', { name: 'Round 2' })
    expect(first).toHaveTextContent(/1Active Star.*2Retired Journeyman/)
    expect(second).toHaveTextContent(/1One Season.*3Never Played/)
    expect(row('Active Star').getByText('New Jersey Nets')).toBeInTheDocument()
  })

  it('links players with a career and marks those who never played', async () => {
    await renderPane()
    expect(screen.getByRole('link', { name: 'Active Star' })).toHaveAttribute(
      'href',
      '/playerHistory/starac01'
    )
    expect(screen.queryByRole('link', { name: 'Never Played' })).toBeNull()
    const never = row('Never Played')
    expect(never.getByText('Has not played in the NBA')).toBeInTheDocument()
    expect(never.queryByRole('list')).toBeNull()
    expect(never.queryByText(/Active|Box Plus/)).toBeNull()
  })

  it('describes the BPM graph of a player who has played', async () => {
    await renderPane()
    expect(
      row('Active Star').getByText(
        'Box Plus/Minus by season, 2009-10 to 2012-13. Best 5.6 in 2012-13.'
      )
    ).toBeInTheDocument()
  })

  it('has a column for each part of a career', async () => {
    await renderPane()
    const table = screen.getByRole('table', { name: 'Round 1' })
    const headers = within(table).getAllByRole('columnheader')
    expect(headers.map((header) => header.textContent)).toEqual([
      'Pick',
      'Player',
      'Age',
      '+/-',
      'Teams',
      'Years',
      'Retired',
      'Titles',
    ])
  })

  it('shows the age on draft night, or a dash when it is not known', async () => {
    await renderPane()
    const age = (name: string) => row(name).getAllByRole('cell')[2].textContent
    expect(age('Active Star')).toBe('21')
    expect(age('Never Played')).toBe('19')
    expect(age('One Season')).toBe('–')
  })

  it('counts the seasons played, leaving out missed ones', async () => {
    await renderPane()
    const years = (name: string) =>
      row(name).getAllByRole('cell').at(-3)?.textContent
    expect(years('Active Star')).toBe('4')
    expect(years('Retired Journeyman')).toBe('2')
  })

  it('shows active or the year retired', async () => {
    await renderPane()
    const retired = (name: string) =>
      row(name).getAllByRole('cell').at(-2)?.textContent
    expect(retired('Active Star')).toBe('Active')
    expect(retired('Retired Journeyman')).toBe('2012')
  })

  it('shows the winning team once per title, and nothing without one', async () => {
    await renderPane()
    const titles = (name: string) => row(name).getAllByRole('cell').at(-1)!
    expect(names(titles('Active Star'))).toEqual([
      'Golden State Warriors',
      'Golden State Warriors',
    ])
    expect(titles('Retired Journeyman')).toBeEmptyDOMElement()
  })

  it('shows teams played for in order, without a drafting team they skipped', async () => {
    await renderPane()
    const teams = (name: string) => names(row(name).getAllByRole('list')[0])
    expect(teams('Retired Journeyman')).toEqual([
      'Washington Wizards',
      'Boston Celtics',
      'Miami Heat',
    ])
    expect(teams('Active Star')).toEqual(['Golden State Warriors'])
  })

  it('says so when the class cannot be loaded', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    await renderPane(2010)
    expect(
      screen.getByText('Draft data could not be loaded.')
    ).toBeInTheDocument()
    error.mockRestore()
  })
})
