import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from 'test/renderWithRouter'
import { getPinnedTeams, setPinnedTeams } from '@/store/slices/chart'
import { Team } from 'types'

vi.mock(
  'data/seasons',
  async () =>
    (await import('test/mockSeasons')).buildMockSeasons('2021-22', '2020-21')
)

vi.mock('data/drafts.json', () => ({
  default: {
    piercpa01: { year: 1998, round: 1, pick: 10, team: 'Boston Celtics', teamId: 'bos' },
  },
}))

const path = (router: { state: { location: { pathname: string } } }) =>
  router.state.location.pathname
// Waits for any route or season loading state to finish
const settle = () =>
  waitFor(() => expect(screen.queryByText(/^Loading/)).not.toBeInTheDocument())
const bodyRows = () =>
  within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row')
const ratings = (row: HTMLElement) =>
  within(row)
    .getAllByRole('cell')
    .map((cell) => cell.getAttribute('data-rating'))

// The chart view also links award winners, so look for the name in the roster table
const rosterLink = (name: string) =>
  within(screen.getByRole('table')).getByRole('link', { name })

beforeEach(() => sessionStorage.clear())
afterEach(cleanup)

describe('Player history', () => {
  it('opens from a player name in the roster pane', async () => {
    const user = userEvent.setup()
    const { router, store } = await renderWithRouter(['/2021-22'])
    await settle()
    act(() => {
      store.dispatch(setPinnedTeams([Team.Boston]))
    })
    await user.click(screen.getByRole('tab', { name: 'Roster' }))
    const rosterRatings = ratings(
      rosterLink('Paul Pierce').closest('tr')!
    ).slice(1)

    await user.click(rosterLink('Paul Pierce'))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Paul Pierce' })
    ).toBeInTheDocument()
    expect(path(router)).toBe('/playerHistory/piercpa01')
    expect(
      bodyRows().map((row) => within(row).getAllByRole('cell')[0].textContent)
    ).toEqual(['2021-22', '2022', '2020-21', '1998'])
    expect(
      within(bodyRows()[2]).getByText('Detroit Pistons')
    ).toBeInTheDocument()
    expect(ratings(bodyRows()[0]).slice(2, -1)).toEqual(rosterRatings)
    expect(
      screen.queryByRole('columnheader', { name: 'Playoffs' })
    ).toBeNull()
    expect(within(bodyRows()[0]).queryByText('NBA champion')).toBeNull()
    expect(within(bodyRows()[2]).queryByRole('img')).toBeNull()
    expect(
      within(within(bodyRows()[0]).getByRole('list', { name: 'Season awards' }))
        .getAllByRole('listitem')
        .map((item) => item.textContent)
    ).toEqual([
      'All-NBA 2ndAll-NBA Second Team',
      'All-StarAll-Star',
      'MVP 3rd3rd in Most Valuable Player voting',
    ])
    expect(
      within(bodyRows()[2]).queryByRole('list', { name: 'Season awards' })
    ).toBeNull()
  })

  it('opens a row as its season with only its team pinned', async () => {
    const user = userEvent.setup()
    const { router, store } = await renderWithRouter([
      '/playerHistory/piercpa01',
    ])
    await settle()
    await user.click(
      await screen.findByRole('row', { name: 'Detroit Pistons 2020-21 season' })
    )
    await waitFor(() => expect(path(router)).toBe('/2020-21'))
    expect(getPinnedTeams(store.getState())).toEqual([Team.Detroit])

    await act(() => router.navigate(-1))
    await waitFor(() => expect(path(router)).toBe('/playerHistory/piercpa01'))
  })

  it('opens a focused row with Enter', async () => {
    const user = userEvent.setup()
    const { router, store } = await renderWithRouter([
      '/playerHistory/piercpa01',
    ])
    await settle()
    const row = await screen.findByRole('row', {
      name: 'Boston Celtics 2021-22 season',
    })
    row.focus()
    await user.keyboard('{Enter}')
    await waitFor(() => expect(path(router)).toBe('/2021-22'))
    expect(getPinnedTeams(store.getState())).toEqual([Team.Boston])
  })

  it('shows postseason averages under their season, always rated', async () => {
    await renderWithRouter(['/playerHistory/piercpa01'])
    const line = await screen.findByRole('row', {
      name: 'Boston Celtics 2021-22 playoffs',
    })
    expect(bodyRows().indexOf(line)).toBe(1)
    const cells = within(line).getAllByRole('cell')
    expect(cells.map((cell) => cell.textContent)).toEqual([
      '2022', 'Boston Celtics💍NBA champion', 'SF', '30', '5', '38.2', '21.3', '5.1', '4.5', '1.3', '0.1', '–', '',
    ])
    expect(ratings(line).slice(6, 12)).toEqual([
      'elite', 'fair', 'good', 'good', 'poor', null,
    ])
    // Unchanged and missing stats get no chevron
    expect(
      cells.map((cell) => within(cell).queryByRole('img')?.title)
    ).toEqual([
      ...Array(5).fill(undefined),
      'Up from 35.9 in the regular season',
      'Up from 19.6 in the regular season',
      ...Array(3).fill(undefined),
      'Down from 0.5 in the regular season',
      ...Array(2).fill(undefined),
    ])
    expect(within(cells[6]).getByRole('img')).toHaveClass('text-stat-good')
    expect(within(cells[10]).getByRole('img')).toHaveClass('text-stat-poor')
    expect(
      screen.queryByRole('row', { name: 'Detroit Pistons 2020-21 playoffs' })
    ).toBeNull()
  })

  it('shows a postseason without a regular season on its own line', async () => {
    await renderWithRouter(['/playerHistory/billuch01'])
    const line = await screen.findByRole('row', {
      name: 'Miami Heat 2021-22 playoffs',
    })
    const [season, team] = within(line).getAllByRole('cell')
    expect(season).toHaveTextContent(/^2021-222022$/)
    expect(team).toHaveTextContent('Miami Heat')
    expect(team).toHaveTextContent('Lost in the second round')
    expect(ratings(line)).not.toContain('unrated')
    expect(
      within(line).queryByRole('img', { name: /regular season/ })
    ).toBeNull()
  })

  it.each(['click', 'Enter'])('opens a postseason line with %s', async (how) => {
    const user = userEvent.setup()
    const { router, store } = await renderWithRouter([
      '/playerHistory/billuch01',
    ])
    const line = await screen.findByRole('row', {
      name: 'Miami Heat 2021-22 playoffs',
    })
    if (how === 'click') await user.click(line)
    else {
      line.focus()
      await user.keyboard('{Enter}')
    }
    await waitFor(() => expect(path(router)).toBe('/2021-22'))
    expect(getPinnedTeams(store.getState())).toEqual([Team.Miami])
  })

  it('goes back to the last season chart with its teams still pinned', async () => {
    const user = userEvent.setup()
    const { router, store } = await renderWithRouter(['/2020-21'])
    await settle()
    act(() => {
      store.dispatch(setPinnedTeams([Team.Detroit]))
    })
    await user.click(screen.getByRole('tab', { name: 'Roster' }))
    await user.click(rosterLink('Paul Pierce'))
    await user.type(await screen.findByLabelText('Player name'), 'joe s')
    await user.keyboard('{Enter}')
    await screen.findByRole('heading', { level: 1, name: 'Joe Scrub' })

    await user.click(screen.getByRole('link', { name: 'Back to chart' }))
    await waitFor(() => expect(path(router)).toBe('/2020-21'))
    expect(getPinnedTeams(store.getState())).toEqual([Team.Detroit])
  })

  it('shows how the player was drafted, when known', async () => {
    const { router } = await renderWithRouter(['/playerHistory/piercpa01'])
    await screen.findByRole('heading', { level: 1, name: 'Paul Pierce' })
    expect(
      within(bodyRows().at(-1)!)
        .getAllByRole('cell')
        .map((cell) => cell.textContent)
    ).toEqual([
      '1998',
      'Boston Celtics',
      'Drafted 1st Round 10th pick',
    ])

    await act(() => router.navigate('/playerHistory/scrubjo01'))
    await screen.findByRole('heading', { level: 1, name: 'Joe Scrub' })
    expect(screen.queryByRole('row', { name: 'Draft' })).toBeNull()
  })

  it('goes back to the latest season when opened directly', async () => {
    await renderWithRouter(['/playerHistory/piercpa01'])
    expect(screen.getByRole('link', { name: 'Back to chart' })).toHaveAttribute(
      'href',
      '/2021-22'
    )
  })

  it('shows player not found for an unknown player', async () => {
    await renderWithRouter(['/playerHistory/zzzzzz99'])
    await settle()
    expect(await screen.findByText('Player not found')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /back to the rankings chart/i })
    ).toBeInTheDocument()
  })

  it("names the player in the browser tab", async () => {
    await renderWithRouter(['/playerHistory/piercpa01'])
    await settle()
    const name = (await screen.findByRole('heading', { level: 1 })).textContent
    expect(document.title).toBe(`${name} · NBA Weekly Power Rankings`)
  })

  it('shows player not found for a malformed player id', async () => {
    await renderWithRouter(['/playerHistory/Curry'])
    expect(await screen.findByText('Player not found')).toBeInTheDocument()
  })

  it('jumps to another player from the search', async () => {
    const user = userEvent.setup()
    const { router } = await renderWithRouter(['/playerHistory/piercpa01'])
    await user.type(await screen.findByLabelText('Player name'), 'joe s')
    expect(
      screen.getAllByRole('option').map((option) => option.textContent)
    ).toEqual(['Joe Scrub'])
    await user.keyboard('{Enter}')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Joe Scrub' })
    ).toBeInTheDocument()
    expect(path(router)).toBe('/playerHistory/scrubjo01')
  })

  it('says when no player matches', async () => {
    const user = userEvent.setup()
    await renderWithRouter(['/playerHistory/piercpa01'])
    await user.type(await screen.findByLabelText('Player name'), 'zzz')
    expect(await screen.findByText(/No players found\./)).toBeInTheDocument()
  })
})
