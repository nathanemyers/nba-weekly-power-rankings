import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DetailTabs from './DetailTabs'
import { renderInSeason } from 'test/renderWithRouter'
import { getPinnedTeams, setPinnedTeams } from '@/store/slices/chart'
import { Team } from 'types'

vi.mock('data/seasons', async () => {
  const { buildRankings, PLAYOFFS, ROSTERS, STORYLINES } =
    await import('test/fixtures')
  const { mockSeasonModule } = await import('test/mockSeasons')
  return mockSeasonModule({
    long: {
      season: 'long',
      source: 'nba',
      maxWeek: 26,
      rankings: buildRankings(26),
      summaries: {
        bos: 'Boston led from the first week.',
        mia: 'Miami hovered at tenth.',
      },
      rosters: ROSTERS,
    },
    storied: {
      season: 'storied',
      source: 'nba',
      maxWeek: 8,
      rankings: buildRankings(8),
      playoffs: PLAYOFFS,
      storylines: STORYLINES,
    },
    '2008-09': {
      season: '2008-09',
      source: 'nba',
      maxWeek: 8,
      rankings: buildRankings(8),
      playoffs: PLAYOFFS,
      rosters: ROSTERS,
    },
    '2009-10': {
      season: '2009-10',
      source: 'nba',
      maxWeek: 8,
      rankings: buildRankings(8),
    },
    bare: {
      season: 'bare',
      source: 'nba',
      maxWeek: 8,
      rankings: {},
    },
  })
})

const loadClass = vi.hoisted(() => vi.fn())

vi.mock('data/draft-classes', async () => {
  const { DRAFT_CLASS } = await import('test/draftClassFixtures')
  loadClass.mockResolvedValue({ default: DRAFT_CLASS })
  return { draftClassLoaders: { 2009: loadClass, 2010: loadClass } }
})

async function renderTabs(pinned: Team[] = [], season = 'long', search = '') {
  const result = await renderInSeason(<DetailTabs />, season, search)
  pin(result.store, pinned)
  return result
}

function pin(
  store: Awaited<ReturnType<typeof renderInSeason>>['store'],
  teams: Team[]
) {
  act(() => {
    store.dispatch(setPinnedTeams(teams))
  })
}

const enabledTabs = () =>
  screen
    .queryAllByRole('tab')
    .filter((tab) => !tab.hasAttribute('disabled'))
    .map((tab) => tab.textContent)
const selectedTab = () =>
  screen
    .getAllByRole('tab')
    .find((tab) => tab.getAttribute('aria-selected') === 'true')?.textContent

afterEach(cleanup)

describe('DetailTabs', () => {
  it('shows Awards by default and disables team tabs when nothing is pinned', async () => {
    await renderTabs()
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Storylines',
      'Trends',
      'Roster',
      'Awards',
      'Draft',
    ])
    expect(enabledTabs()).toEqual(['Trends', 'Awards'])
    expect(selectedTab()).toBe('Awards')
  })

  it('opens on Roster when a pinned team has an AI summary but no storylines', async () => {
    await renderTabs([Team.Boston])
    expect(enabledTabs()).toEqual(['Trends', 'Roster', 'Awards'])
    expect(selectedTab()).toBe('Roster')
    expect(screen.queryByText('Boston led from the first week.')).toBeNull()
  })

  it('keeps Roster selected when another team with a roster is pinned', async () => {
    const user = userEvent.setup()
    const { store } = await renderTabs([Team.Boston])
    await user.click(screen.getByRole('tab', { name: 'Roster' }))
    pin(store, [Team.Detroit])
    expect(selectedTab()).toBe('Roster')
  })

  it('keeps the chosen tab across pin changes while it is available', async () => {
    const user = userEvent.setup()
    const { store } = await renderTabs([Team.Boston])
    await user.click(screen.getByRole('tab', { name: 'Trends' }))
    pin(store, [Team.Miami])
    expect(selectedTab()).toBe('Trends')
  })

  it('falls back to the default when the chosen tab disappears', async () => {
    const user = userEvent.setup()
    const { store } = await renderTabs([Team.Boston])
    await user.click(screen.getByRole('tab', { name: 'Roster' }))
    pin(store, [])
    expect(selectedTab()).toBe('Awards')
  })

  it('opens on Storylines with season storylines when the season has them and nothing is pinned', async () => {
    await renderTabs([], 'storied')
    expect(enabledTabs()).toContain('Storylines')
    expect(selectedTab()).toBe('Storylines')
    expect(
      within(screen.getByRole('tabpanel')).getByRole('list', {
        name: 'storied storylines',
      })
    ).toBeInTheDocument()
  })

  it('offers Storylines for a pinned team with storylines', async () => {
    await renderTabs([Team.Miami], 'storied')
    expect(enabledTabs()).toContain('Storylines')
    expect(selectedTab()).toBe('Storylines')
    expect(
      within(screen.getByRole('tabpanel')).getByRole('link', {
        name: 'miami-slump headline',
      })
    ).toBeInTheDocument()
  })

  it('renders nothing when no tab has content', async () => {
    await renderTabs([], 'bare')
    expect(screen.queryByRole('tablist')).toBeNull()
  })

  it('pins a team chosen from Trends', async () => {
    const user = userEvent.setup()
    const { store } = await renderTabs()
    await user.click(screen.getByRole('tab', { name: 'Trends' }))
    const panel = screen.getByRole('tabpanel')
    await user.click(
      within(panel).getAllByRole('button', { name: /Detroit Pistons/ })[0]
    )
    expect(getPinnedTeams(store.getState())).toEqual([Team.Detroit])
  })

  it('loads the draft class only once Draft is chosen, whichever team is pinned', async () => {
    const user = userEvent.setup()
    const { store } = await renderTabs([], '2008-09')
    expect(selectedTab()).toBe('Awards')
    expect(loadClass).not.toHaveBeenCalled()
    // Lets the class load settle inside act, which a suspended component needs to retry
    await act(async () => {
      await user.click(screen.getByRole('tab', { name: 'Draft' }))
    })
    const heading = { name: '2009 NBA Draft' }
    expect(await screen.findByRole('heading', heading)).toBeInTheDocument()
    pin(store, [Team.Boston])
    expect(selectedTab()).toBe('Draft')
    expect(screen.getByRole('heading', heading)).toBeInTheDocument()
    expect(loadClass).toHaveBeenCalledOnce()
  })

  it('opens and scrolls to the tab named in the address, ignoring unknown ones', async () => {
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
    await renderTabs([Team.Boston], '2008-09', '?tab=draft')
    expect(selectedTab()).toBe('Draft')
    expect(scroll).toHaveBeenCalled()
    cleanup()
    scroll.mockClear()
    await renderTabs([], '2008-09', '?tab=nonsense')
    expect(selectedTab()).toBe('Awards')
    expect(scroll).not.toHaveBeenCalled()
    scroll.mockRestore()
  })

  it('disables Draft for a season in progress or without a class', async () => {
    await renderTabs([], '2009-10')
    expect(enabledTabs()).not.toContain('Draft')
    cleanup()
    await renderTabs([], 'storied')
    expect(enabledTabs()).not.toContain('Draft')
  })
})
