import type { DraftClass } from 'schemas/draftClass'
import { Team } from 'types'

// An active star, a retired journeyman, a one-season player and one who never played
export const DRAFT_CLASS: DraftClass = {
  year: 2009,
  latestSeason: '2012-13',
  picks: [
    {
      round: 1,
      pick: 1,
      name: 'Active Star',
      team: 'New Jersey Nets',
      teamId: Team.Brooklyn,
      playerId: 'starac01',
      age: 21,
      career: {
        seasons: [
          { season: '2009-10', g: 80, mpg: 36, bpm: -0.5 },
          { season: '2010-11', g: 74, mpg: 34, bpm: 2.0 },
          { season: '2011-12', g: 26, mpg: 28, bpm: 3.5 },
          { season: '2012-13', g: 78, mpg: 38, bpm: 5.6 },
        ],
        teams: [Team.GoldenState],
        titles: [Team.GoldenState, Team.GoldenState],
      },
    },
    {
      round: 1,
      pick: 2,
      name: 'Retired Journeyman',
      team: 'Boston Celtics',
      teamId: Team.Boston,
      playerId: 'journre01',
      career: {
        seasons: [
          { season: '2009-10', g: 40, mpg: 15, bpm: -2.0 },
          { season: '2011-12', g: 5, mpg: 4, bpm: 20.0 },
        ],
        teams: [Team.Washington, Team.Boston, Team.Miami],
        titles: [],
        retired: 2012,
      },
    },
    {
      round: 2,
      pick: 1,
      name: 'One Season',
      team: 'Miami Heat',
      teamId: Team.Miami,
      playerId: 'seasoon01',
      career: {
        seasons: [{ season: '2009-10', g: 50, mpg: 20, bpm: -1.0 }],
        teams: [Team.Miami],
        titles: [Team.Miami],
        retired: 2010,
      },
    },
    {
      round: 2,
      pick: 3,
      name: 'Never Played',
      team: 'Utah Jazz',
      teamId: Team.Utah,
      playerId: 'neverpl01',
      age: 19,
    },
  ],
}

// Builds a data/draft-classes module mock from raw classes keyed by year
export const mockDraftClassModule = (classes: Record<string, unknown>) => ({
  draftClassLoaders: Object.fromEntries(
    Object.entries(classes).map(([year, raw]) => [
      year,
      () =>
        raw instanceof Error
          ? Promise.reject(raw)
          : Promise.resolve({ default: raw }),
    ])
  ),
})
