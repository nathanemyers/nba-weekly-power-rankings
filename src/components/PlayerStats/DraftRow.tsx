import { cn } from 'cn'
import { ordinal } from '@/data/awards'
import { possessive } from '@/data/possessive'
import type { DraftRecord } from 'schemas/draft'
import TeamLogo from 'components/TeamLogo'
import { TableCell, TableRow } from 'components/ui/table'
import { StatSpanCell } from './statColumns'

/** The last row of the player history table: year, team, then round and pick from the Pos column on, or "Undrafted". */
export default function DraftRow(props: {
  draft: DraftRecord
  onOpen?: () => void
}) {
  const { onOpen } = props
  const pick = 'undrafted' in props.draft ? undefined : props.draft

  return (
    <TableRow
      aria-label="Draft"
      tabIndex={onOpen ? 0 : undefined}
      className={cn(
        'group',
        onOpen ? 'cursor-pointer hover:bg-muted' : 'hover:bg-transparent'
      )}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === 'Enter') onOpen?.()
      }}
    >
      <TableCell
        className={cn(
          'sticky left-0 w-24 min-w-24 bg-background text-right font-medium transition-colors',
          onOpen && 'group-hover:bg-muted'
        )}
      >
        {pick ? pick.year : 'Undrafted'}
      </TableCell>
      <TableCell
        className={cn(
          'sticky left-24 bg-background transition-colors',
          onOpen && 'group-hover:bg-muted'
        )}
      >
        {pick && (
          <span className="flex w-max items-center gap-2">
            <TeamLogo
              team={pick.teamId}
              alt=""
              className="size-5 object-contain"
            />
            <span className="sr-only sm:not-sr-only">{pick.team}</span>
          </span>
        )}
      </TableCell>
      <StatSpanCell others={1}>
        {pick &&
          `Drafted ${ordinal(pick.round)} Round ${ordinal(pick.pick)} pick`}
        {pick?.from && (
          <span className="text-muted-foreground">
            {` (${possessive(pick.from)} pick)`}
          </span>
        )}
      </StatSpanCell>
    </TableRow>
  )
}
