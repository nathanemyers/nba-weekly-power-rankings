import BandedLine, { DOT_SIZE } from 'components/TrendMinimap/BandedLine'
import { isRatable, STAT_BREAKPOINTS } from 'components/PlayerStats/statRating'
import type { CareerSeason } from 'schemas/draftClass'

const WIDTH = 120
const HEIGHT = 40
const PADDING = 3
const MAX_PER = 30

const y = (per: number) => {
  const shown = Math.min(MAX_PER, Math.max(0, per))
  return PADDING + (1 - shown / MAX_PER) * (HEIGHT - PADDING * 2)
}

const { low, high, elite } = STAT_BREAKPOINTS.per
const BANDS = [
  { name: 'elite', top: 0, bottom: y(elite), className: 'stroke-stat-elite' },
  {
    name: 'good',
    top: y(elite),
    bottom: y(high),
    className: 'stroke-stat-good',
  },
  { name: 'fair', top: y(high), bottom: y(low), className: 'stroke-stat-fair' },
  { name: 'poor', top: y(low), bottom: HEIGHT, className: 'stroke-stat-poor' },
]

const startYear = (season: string) => Number(season.slice(0, 4))

type Point = { year: number; at: string; rated: boolean }

// Splits seasons into lines through neighbors and dots for seasons that no line of this kind reaches
function tracePaths(points: Point[], rated: boolean) {
  const joins = (a?: Point, b?: Point) =>
    !!a && !!b && b.year === a.year + 1 && (a.rated && b.rated) === rated
  const line: string[] = []
  const dots: string[] = []
  points.forEach((point, i) => {
    if (joins(points[i - 1], point)) line.push(`L${point.at}`)
    else if (joins(point, points[i + 1])) line.push(`M${point.at}`)
    else if (point.rated === rated) dots.push(`M${point.at} L${point.at}`)
  })
  return { line: line.join(' '), dots: dots.join(' ') }
}

function describe(seasons: CareerSeason[]) {
  const first = seasons[0].season
  const last = seasons[seasons.length - 1].season
  const best = seasons
    .filter((each) => each.per !== null && isRatable(each))
    .toSorted((a, b) => b.per! - a.per!)[0]
  const range = first === last ? first : `${first} to ${last}`
  return (
    `PER by season, ${range}.` +
    (best ? ` Best ${best.per!.toFixed(1)} in ${best.season}.` : '')
  )
}

interface PerMinimapProps {
  seasons: CareerSeason[]
  draftYear: number
  latestSeason: string
}

export default function PerMinimap(props: PerMinimapProps) {
  const { seasons, draftYear } = props
  if (!seasons.length) return null

  const lastStep = Math.max(1, startYear(props.latestSeason) - draftYear)
  const x = (year: number) =>
    PADDING + ((year - draftYear) / lastStep) * (WIDTH - PADDING * 2)

  const points = seasons.flatMap((each): Point[] => {
    if (each.per === null) return []
    const year = startYear(each.season)
    return [{ year, at: `${x(year)},${y(each.per)}`, rated: isRatable(each) }]
  })

  const rated = tracePaths(points, true)
  const unrated = tracePaths(points, false)

  return (
    <>
      <BandedLine
        d={rated.line}
        dots={rated.dots}
        bands={BANDS}
        width={WIDTH}
        height={HEIGHT}
      >
        {[
          { name: 'line', d: unrated.line, size: 2 },
          { name: 'dots', d: unrated.dots, size: DOT_SIZE },
        ].map((path) => (
          <path
            key={path.name}
            data-unrated={path.name}
            d={path.d}
            className="stroke-muted-foreground/50"
            fill="none"
            strokeWidth={path.size}
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </BandedLine>
      <span className="sr-only">{describe(seasons)}</span>
    </>
  )
}
