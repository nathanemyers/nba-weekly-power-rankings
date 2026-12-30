import type { PostseasonEntry } from 'types'

export type StatRating = 'elite' | 'good' | 'fair' | 'poor'

export const RATING_CLASSES: Record<StatRating, string> = {
  elite: 'text-stat-elite',
  good: 'text-stat-good',
  fair: 'text-stat-fair',
  poor: 'text-stat-poor',
}

export type RatedStat = 'pts' | 'trb' | 'ast' | 'stl' | 'blk' | 'bpm'

type Breakpoints = {
  low: number
  high: number
  elite: number
}

// 25th, 75th and 90th percentiles of 2003-04 to 2025-26 player-team seasons with 10+ games and 10+ minutes per game
export const STAT_BREAKPOINTS: Record<RatedStat, Breakpoints> = {
  pts: { low: 6, high: 13.5, elite: 19 },
  trb: { low: 2.5, high: 5.5, elite: 7.5 },
  ast: { low: 1, high: 3, elite: 5 },
  stl: { low: 0.5, high: 1, elite: 1.4 },
  blk: { low: 0.2, high: 0.6, elite: 1.0 },
  bpm: { low: -2.6, high: 0.8, elite: 2.7 },
}

// Share of qualified player-seasons in each rating, lowest first; update alongside STAT_BREAKPOINTS
export const RATING_BANDS: { rating: StatRating; percent: number }[] = [
  { rating: 'poor', percent: 25 },
  { rating: 'fair', percent: 50 },
  { rating: 'good', percent: 15 },
  { rating: 'elite', percent: 10 },
]

export const BPM_DESCRIPTION =
  'Box Plus/Minus: points per 100 possessions compared with a league-average player, who is 0'

export const MIN_RATED_GAMES = 10
export const MIN_RATED_MINUTES = 10

/** Whether a player's line is large enough to be rated against the breakpoints. */
export function isRatable(player: Pick<PostseasonEntry, 'g' | 'mpg'>): boolean {
  return player.g >= MIN_RATED_GAMES && player.mpg >= MIN_RATED_MINUTES
}

/** Rates a player's stat against the breakpoints, or returns undefined for small samples unless they are allowed. */
export function statRating(
  player: PostseasonEntry,
  stat: RatedStat,
  allowSmallSample = false
): StatRating | undefined {
  const value = player[stat]
  if (value === null) return undefined
  if (!allowSmallSample && !isRatable(player)) return undefined
  const { low, high, elite } = STAT_BREAKPOINTS[stat]
  if (value >= elite) return 'elite'
  if (value >= high) return 'good'
  return value >= low ? 'fair' : 'poor'
}
