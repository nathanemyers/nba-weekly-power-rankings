import type { Season } from './seasonData'
import type { PlayoffStage, PostseasonEntry, RosterEntry, Team } from 'types'

// A player's time with one team in a season; player is missing if they only joined for the postseason
export type PlayerStint = {
  season: string
  team: Team
  player?: RosterEntry
  playoff?: PlayoffStage
  postseason?: PostseasonEntry
}

// The 2021-22 season's playoffs are played in 2022
export const playoffYear = (season: string) => Number(season.slice(0, 4)) + 1

type RegularStint = PlayerStint & { player: RosterEntry }

// Orders one season's stints by following each move, then lists the latest team first
function chainStints(stints: RegularStint[]): RegularStint[] {
  const ordered: RegularStint[] = []
  let next = stints.find((stint) => !stint.player.joinedFrom)
  while (next && !ordered.includes(next)) {
    ordered.push(next)
    const leftFor = next.player.leftFor
    next = leftFor ? stints.find((stint) => stint.team === leftFor) : undefined
  }
  return [
    ...ordered,
    ...stints.filter((stint) => !ordered.includes(stint)),
  ].reverse()
}

export function getPlayerHistory(
  seasons: Season[],
  playerId: string
): PlayerStint[] {
  const history = seasons.flatMap((season): PlayerStint[] => {
    const stints: RegularStint[] = []
    const postseasonOnly: PlayerStint[] = []
    for (const team of season.teams) {
      const player = team.roster?.find((entry) => entry.id === playerId)
      const postseason = team.postseason?.find((entry) => entry.id === playerId)
      const stint = {
        season: season.name,
        team: team.teamId,
        postseason,
        playoff: postseason && team.playoff,
      }
      if (!player) {
        if (postseason) postseasonOnly.push(stint)
        continue
      }
      stints.push({ ...stint, player })
    }
    return [...postseasonOnly, ...chainStints(stints)]
  })
  return history.some((stint) => stint.player) ? history : []
}

export type PlayerSummary = {
  id: string
  name: string
  firstSeason: string
  lastSeason: string
  awardSummary: Record<string, number>
  totalSeasons: number
}

function updateAwards(
  totalAwards: Record<string, number>,
  newAwards: string[]
): Record<string, number> {
  newAwards.forEach((award) => {
    if (totalAwards[award]) {
      totalAwards[award] += 1
    } else {
      totalAwards[award] = 1
    }
  })
  return totalAwards
}

export function getAllPlayers(seasons: Season[]): PlayerSummary[] {
  const players: Record<string, PlayerSummary> = {}
  for (const season of seasons) {
    for (const team of season.teams) {
      for (const entry of team.roster ?? []) {
        const known = players[entry.id]
        if (known) {
          known.firstSeason = season.name
          known.totalSeasons += 1
          known.awardSummary = updateAwards(known.awardSummary, entry.awards)
        } else
          players[entry.id] = {
            id: entry.id,
            name: entry.name,
            firstSeason: season.name,
            lastSeason: season.name,
            totalSeasons: 1,
            awardSummary: updateAwards({}, entry.awards),
          }
      }
    }
  }
  return Object.values(players).sort((a, b) => a.name.localeCompare(b.name))
}

const searchable = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export function searchPlayers(
  players: PlayerSummary[],
  query: string,
  limit: number
): PlayerSummary[] {
  const terms = searchable(query).split(/\s+/).filter(Boolean)
  if (!terms.length) return []
  return players
    .filter((player) => {
      const words = searchable(player.name).split(/[\s.'-]+/)
      return terms.every((term) => words.some((word) => word.startsWith(term)))
    })
    .slice(0, limit)
}
