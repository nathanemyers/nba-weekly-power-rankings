import { z } from 'zod'
import { isSeasonName, latestSeason } from './seasonData'

const KEY = 'lastChartSeason'
const StoredSeasonSchema = z.string().refine(isSeasonName)

export function saveChartSeason(season: string) {
  try {
    sessionStorage.setItem(KEY, season)
  } catch {
    // Blocked storage only means the player page goes back to the latest season
  }
}

/** The season chart last opened in this tab, or the latest season. */
export function loadChartSeason(): string | undefined {
  try {
    const stored = StoredSeasonSchema.safeParse(sessionStorage.getItem(KEY))
    return stored.success ? stored.data : latestSeason
  } catch {
    return latestSeason
  }
}
