// Builds one draft class per finished season: every pick, with a summary of what each player went on to do.
import { ageOn } from './birthdates.mjs'
import { draftingTeam } from './drafts.mjs'

const round1 = (value) => Math.round(value * 10) / 10

export const seasonEndYear = (season) => Number(season.slice(0, 4)) + 1

// One season's stints with the teams in the order the player joined them
function chainStints(stints) {
  const ordered = []
  let next = stints.find(({ entry }) => !entry.joinedFrom)
  while (next && !ordered.includes(next)) {
    ordered.push(next)
    const { leftFor } = next.entry
    next = leftFor && stints.find(({ team }) => team === leftFor)
  }
  return [...ordered, ...stints.filter((stint) => !ordered.includes(stint))]
}

function combinedSeason(season, stints) {
  const minutes = ({ g, mpg }) => g * mpg
  const total = (entries) => entries.reduce((sum, entry) => sum + minutes(entry), 0)
  const entries = stints.map(({ entry }) => entry)
  const rated = entries.filter((entry) => entry.bpm !== null && minutes(entry) > 0)
  const g = entries.reduce((sum, entry) => sum + entry.g, 0)
  return {
    season,
    g,
    mpg: round1(total(entries) / g),
    bpm: rated.length ? round1(rated.reduce((sum, entry) => sum + entry.bpm * minutes(entry), 0) / total(rated)) : null,
  }
}

const byPlayer = (teams = {}) => {
  const players = {}
  for (const [team, entries] of Object.entries(teams)) {
    for (const entry of entries) (players[entry.id] ??= []).push({ team, entry })
  }
  return players
}

/** Summarizes every player's career from the built seasons, oldest first, keyed by player ID. */
export function careerSummaries(seasons) {
  const summaries = {}
  const lastPlayed = {}
  let lastFinished

  for (const { season, rosters, playoffStats, playoffs = {} } of seasons) {
    if (Object.values(playoffs).includes('champion')) lastFinished = season
    const regular = byPlayer(rosters)
    const postseason = byPlayer(playoffStats)

    for (const id of Object.keys({ ...regular, ...postseason })) {
      const stints = chainStints(regular[id] ?? [])
      const playoffStints = postseason[id] ?? []
      const summary = (summaries[id] ??= {
        name: '',
        career: { seasons: [], teams: [], titles: [] },
      })
      const { career } = summary

      summary.name = [...stints, ...playoffStints].at(-1).entry.name
      lastPlayed[id] = season
      if (stints.length) career.seasons.push(combinedSeason(season, stints))
      for (const { team } of [...stints, ...playoffStints]) {
        if (!career.teams.includes(team)) career.teams.push(team)
      }
      for (const { team } of playoffStints) {
        if (playoffs[team] === 'champion') career.titles.push(team)
      }
    }
  }

  for (const [id, { career }] of Object.entries(summaries)) {
    if (lastFinished && lastPlayed[id] < lastFinished) career.retired = seasonEndYear(lastPlayed[id])
  }
  return summaries
}

/** Lists one draft's picks with their careers and ages on draft night, leaving out forfeited picks. */
export function draftClass({ year, picks }, summaries, latestSeason, { birthDates = {}, draftDate } = {}) {
  const seen = {}
  const named = picks.filter((pick) => pick.name)
  if (!named.length) throw new Error(`${year} draft: no named picks`)
  return {
    year,
    latestSeason,
    picks: named.map(({ round, pick, overall, team, playerId, name }) => {
      if (playerId && seen[playerId]) throw new Error(`${year} draft: pick ${overall} repeats ${name}`)
      if (playerId) seen[playerId] = true
      const birthDate = playerId && birthDates[playerId]
      const summary = playerId ? summaries[playerId] : undefined
      return {
        round,
        pick,
        name: summary?.name ?? name,
        ...draftingTeam(team, year),
        ...(playerId && { playerId }),
        ...(birthDate && draftDate && { age: ageOn(birthDate, draftDate) }),
        ...(summary && { career: summary.career }),
      }
    }),
  }
}
