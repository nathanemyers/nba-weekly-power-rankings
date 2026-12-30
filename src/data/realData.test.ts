import { expect, it } from 'vitest'
import { DraftsSchema } from 'schemas/draft'
import { lastUpdated } from './lastUpdated'
import { getAllPlayers } from './playerHistory'
import { loadAllSeasons, seasonIndex } from './seasonData'

it('validates every bundled season and its index entry', async () => {
  expect(seasonIndex.length).toBeGreaterThanOrEqual(24)
  const seasons = await loadAllSeasons()
  expect(seasons.map((s) => s.name)).toEqual(seasonIndex.map((e) => e.name))
})

it('gives every team in every bundled season a roster and a head coach', async () => {
  for (const season of await loadAllSeasons()) {
    for (const team of season.teams) {
      expect(
        team.roster?.length,
        `${season.name} ${team.teamId} roster`
      ).toBeGreaterThan(0)
      expect(
        team.coaches?.length,
        `${season.name} ${team.teamId} coaches`
      ).toBeGreaterThan(0)
    }
  }
})

it('has postseason stats for exactly the playoff teams of every finished season', async () => {
  for (const season of await loadAllSeasons()) {
    if (!season.completed) continue
    for (const team of season.teams) {
      expect(
        Boolean(team.postseason?.length),
        `${season.name} ${team.teamId} postseason`
      ).toBe(team.playoff !== undefined)
    }
  }
})

it('has a draft record for at least 99% of players', async () => {
  const drafts = DraftsSchema.parse((await import('data/drafts.json')).default)
  const players = getAllPlayers(await loadAllSeasons())
  const known = players.filter((player) => drafts[player.id])
  expect(known.length / players.length).toBeGreaterThanOrEqual(0.99)
  expect(drafts.curryst01).toEqual({
    year: 2009,
    round: 1,
    pick: 7,
    team: 'Golden State Warriors',
    teamId: 'gsw',
  })
  expect(drafts.brownja02).toMatchObject({ from: 'Brooklyn Nets' })
  expect(drafts.doncilu01).toMatchObject({ team: 'Atlanta Hawks' })
  expect(drafts.duranke01).toMatchObject({ team: 'Seattle SuperSonics' })
  expect(drafts.hasleud01).toEqual({ undrafted: true })
})

it('has a valid last updated date', () => {
  expect(lastUpdated).toBeDefined()
})
