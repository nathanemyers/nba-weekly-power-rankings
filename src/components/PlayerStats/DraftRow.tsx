import { ordinal } from '@/data/awards'
import { possessive } from '@/data/possessive'
import type { DraftRecord } from 'schemas/draft'
import TeamLogo from 'components/TeamLogo'
import { TableCell, TableRow } from 'components/ui/table'
import { StatSpanCell } from './statColumns'

/** The last row of the player history table: year, team, then round and pick from the Pos column on, or "Undrafted". */
export default function DraftRow(props: { draft: DraftRecord }) {
  const pick = 'undrafted' in props.draft ? undefined : props.draft

  return (
    <TableRow aria-label="Draft" className="hover:bg-transparent">
      <TableCell className="sticky left-0 w-24 min-w-24 bg-background font-medium">
        {pick ? pick.year : 'Undrafted'}
      </TableCell>
      <TableCell className="sticky left-24 bg-background">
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
      <TableCell />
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
