import { isRankedWeek } from './articles.mjs'

/** Finds the ranked weeks that are only in the newer article index, for the newest season among them. */
export function findNewWeeks(before, after) {
  const rows = after.filter(
    (row) => isRankedWeek(row) && !before.some((old) => old.slug === row.slug)
  )
  if (rows.length === 0) return null
  const season = rows.map((row) => row.season).sort().at(-1)
  const weeks = rows
    .filter((row) => row.season === season)
    .map((row) => row.week)
    .sort((a, b) => a - b)
  return { season, weeks: weeks.filter((week, i) => week !== weeks[i - 1]) }
}

/** The US Eastern calendar date of a moment, as YYYY-MM-DD. */
export const easternDate = (now) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
