import { Team, Teams } from 'types'
import { getYforRank } from 'components/Chart/utils'
import type { Season } from '@/data/seasonData'
import BandedLine from './BandedLine'

const PADDING = 3
const MARGIN = { top: PADDING, right: PADDING, bottom: PADDING, left: PADDING }
const BAND_SIZE = Teams.length / 3

interface TrendMinimapProps {
  team: Team
  season: Season
  width?: number
  height?: number
  className?: string
}

export default function TrendMinimap(props: TrendMinimapProps) {
  const { season } = props
  const { rankings } = season.teams.find((t) => t.teamId === props.team)!

  const width = props.width ?? 96
  const height = props.height ?? 40
  const plotWidth = width - MARGIN.left - MARGIN.right
  const lastStep = Math.max(1, season.maxWeek - 1)

  const x = (week: number) => MARGIN.left + ((week - 1) / lastStep) * plotWidth
  const y = (rank: number) => getYforRank(rank, height, MARGIN)

  // Start a new subpath after a missing week so the line doesn't bridge the gap
  const d = rankings
    .map((r, i) => {
      const prev = rankings[i - 1]
      const move = !prev || prev.week !== r.week - 1 ? 'M' : 'L'
      return `${move}${x(r.week)},${y(r.rank)}`
    })
    .join(' ')

  const topBoundary = y(BAND_SIZE + 0.5)
  const bottomBoundary = y(BAND_SIZE * 2 + 0.5)
  const bands = [
    { name: 'top', top: 0, bottom: topBoundary, className: 'stroke-rank-up' },
    {
      name: 'middle',
      top: topBoundary,
      bottom: bottomBoundary,
      className: 'stroke-rank-mid',
    },
    {
      name: 'bottom',
      top: bottomBoundary,
      bottom: height,
      className: 'stroke-rank-down',
    },
  ]

  return (
    <BandedLine
      d={d}
      bands={bands}
      width={width}
      height={height}
      className={props.className}
    />
  )
}
