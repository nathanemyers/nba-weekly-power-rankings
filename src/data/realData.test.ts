import { expect, it } from 'vitest'
import { DraftsSchema } from 'schemas/draft'
import { getDraftYear, loadDraftClass } from './draftClasses'
import { lastUpdated } from './lastUpdated'
import { getAllPlayers, getPlayerHistory } from './playerHistory'
import { loadAllSeasons, seasonIndex } from './seasonData'
import { PlayoffStage } from 'types'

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

it('has a draft class for every finished season that agrees with player histories', async () => {
  const seasons = await loadAllSeasons()
  for (const season of seasons.filter((each) => each.completed)) {
    const year = getDraftYear(season)
    expect(year, `${season.name} draft`).toBeDefined()
    const draftClass = await loadDraftClass(year!)
    expect(draftClass, `${year} class`).toBeDefined()
    const aged = draftClass!.picks.filter((each) => each.age !== undefined)
    expect(aged.length / draftClass!.picks.length).toBeGreaterThan(0.9)
    for (const { name, playerId, career } of draftClass!.picks) {
      if (!career) continue
      const history = getPlayerHistory(seasons, playerId!)
      // Player histories are newest first
      const titles = history
        .filter((stint) => stint.playoff === PlayoffStage.Champion)
        .map((stint) => stint.team)
        .reverse()
      expect(career.titles, `${year} ${name}`).toEqual(titles)
    }
  }
})
