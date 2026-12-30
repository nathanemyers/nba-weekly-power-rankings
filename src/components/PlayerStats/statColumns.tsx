import { cn } from 'cn'
import type { PostseasonEntry } from 'types'
import {
  isRatable,
  RATING_CLASSES,
  statRating,
  type RatedStat,
} from './statRating'
import { TableCell, TableHead } from 'components/ui/table'

export type StatColumn = {
  label: string
  title: string
  value: (player: PostseasonEntry) => string
  rated?: RatedStat
  compact?: true
}

const decimal = (value: number | null) =>
  value === null ? '–' : value.toFixed(1)

const STAT_COLUMNS: StatColumn[] = [
  { label: 'Pos', title: 'Position', value: (p) => p.pos },
  {
    label: 'Age',
    title: 'Age on February 1 of the season',
    value: (p) => String(p.age),
  },
  { label: 'G', title: 'Games played', value: (p) => String(p.g) },
  { label: 'MIN', title: 'Minutes per game', value: (p) => decimal(p.mpg) },
  {
    label: 'PTS',
    title: 'Points per game',
    value: (p) => decimal(p.pts),
    rated: 'pts',
    compact: true,
  },
  {
    label: 'REB',
    title: 'Rebounds per game',
    value: (p) => decimal(p.trb),
    rated: 'trb',
    compact: true,
  },
  {
    label: 'AST',
    title: 'Assists per game',
    value: (p) => decimal(p.ast),
    rated: 'ast',
    compact: true,
  },
  {
    label: 'STL',
    title: 'Steals per game',
    value: (p) => decimal(p.stl),
    rated: 'stl',
  },
  {
    label: 'BLK',
    title: 'Blocks per game',
    value: (p) => decimal(p.blk),
    rated: 'blk',
  },
  {
    label: 'PER',
    title: 'Player Efficiency Rating',
    value: (p) => decimal(p.per),
    rated: 'per',
  },
]

// Compact tables show only the core box-score columns on phones
const hideOnPhone = (compact: boolean | undefined, column: StatColumn) =>
  compact && !column.compact && 'hidden sm:table-cell'

export function StatHeads(props: { compact?: boolean }) {
  return STAT_COLUMNS.map((column) => (
    <TableHead
      key={column.label}
      title={column.title}
      className={cn('text-right', hideOnPhone(props.compact, column))}
    >
      {column.label}
    </TableHead>
  ))
}

export function StatCells(props: {
  player: PostseasonEntry
  compact?: boolean
  rateSmallSamples?: boolean
}) {
  return STAT_COLUMNS.map((column) => {
    const unrated =
      column.rated && !props.rateSmallSamples && !isRatable(props.player)
    const rating = column.rated
      ? statRating(props.player, column.rated, props.rateSmallSamples)
      : undefined
    return (
      <TableCell
        key={column.label}
        data-rating={unrated ? 'unrated' : rating}
        className={cn(
          'text-right tabular-nums',
          hideOnPhone(props.compact, column),
          rating && RATING_CLASSES[rating],
          unrated && 'text-muted-foreground'
        )}
      >
        {column.value(props.player)}
      </TableCell>
    )
  })
}
