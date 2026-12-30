import { cn } from 'cn'
import { ChevronDown, ChevronUp } from 'lucide-react'
import type { ReactNode } from 'react'
import type { PostseasonEntry } from 'types'
import {
  BPM_DESCRIPTION,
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
  compared?: 'mpg' | RatedStat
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
  {
    label: 'MIN',
    title: 'Minutes per game',
    value: (p) => decimal(p.mpg),
    compared: 'mpg',
  },
  {
    label: 'PTS',
    title: 'Points per game',
    value: (p) => decimal(p.pts),
    rated: 'pts',
    compared: 'pts',
    compact: true,
  },
  {
    label: 'REB',
    title: 'Rebounds per game',
    value: (p) => decimal(p.trb),
    rated: 'trb',
    compared: 'trb',
    compact: true,
  },
  {
    label: 'AST',
    title: 'Assists per game',
    value: (p) => decimal(p.ast),
    rated: 'ast',
    compared: 'ast',
    compact: true,
  },
  {
    label: 'STL',
    title: 'Steals per game',
    value: (p) => decimal(p.stl),
    rated: 'stl',
    compared: 'stl',
  },
  {
    label: 'BLK',
    title: 'Blocks per game',
    value: (p) => decimal(p.blk),
    rated: 'blk',
    compared: 'blk',
  },
  {
    label: '+/-',
    title: BPM_DESCRIPTION,
    value: (p) => decimal(p.bpm),
    rated: 'bpm',
    compared: 'bpm',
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

// Its right margin cancels its width and left margin, so numbers stay lined up with rows that have no chevron
function ChangeChevron(props: { from: number | null; to: number | null }) {
  const { from, to } = props
  if (from === null || to === null || from === to) return null
  const improved = to > from
  const label = `${improved ? 'Up' : 'Down'} from ${decimal(from)} in the regular season`
  const Icon = improved ? ChevronUp : ChevronDown
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={cn(
        '-mr-3.25 ml-px inline-block pb-0.5 align-middle',
        improved ? 'text-stat-good' : 'text-stat-poor'
      )}
    >
      <Icon aria-hidden className="size-3" strokeWidth={3} />
    </span>
  )
}

export function StatCells(props: {
  player: PostseasonEntry
  compact?: boolean
  rateSmallSamples?: boolean
  comparedTo?: PostseasonEntry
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
        {props.comparedTo && column.compared && (
          <ChangeChevron
            from={props.comparedTo[column.compared]}
            to={props.player[column.compared]}
          />
        )}
      </TableCell>
    )
  })
}

/** One cell as wide as every stat column plus the given number of others. */
export function StatSpanCell(props: { others: number; children: ReactNode }) {
  return (
    <TableCell colSpan={STAT_COLUMNS.length + props.others}>
      {props.children}
    </TableCell>
  )
}
