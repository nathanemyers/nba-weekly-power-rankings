import { Fragment, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { useAppDispatch } from '@/store/hooks'
import { setPinnedTeams } from '@/store/slices/chart'
import type { PlayerStint } from '@/data/playerHistory'
import { getTeamName, type Team } from 'types'
import type { DraftRecord } from 'schemas/draft'
import AwardBadges from './AwardBadges'
import DraftRow from './DraftRow'
import { PLAYOFF_MEDALS } from 'components/Chart/utils'
import { StatCells, StatHeads } from './statColumns'
import TeamLogo from 'components/TeamLogo'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'components/ui/table'

function HistoryRow(props: {
  label: string
  season: ReactNode
  team: ReactNode
  onOpen: () => void
  children: ReactNode
}) {
  return (
    <TableRow
      tabIndex={0}
      aria-label={props.label}
      className="group cursor-pointer hover:bg-muted"
      onClick={props.onOpen}
      onKeyDown={(event) => {
        if (event.key === 'Enter') props.onOpen()
      }}
    >
      <TableCell className="sticky left-0 w-24 min-w-24 bg-background font-medium transition-colors group-hover:bg-muted">
        {props.season}
      </TableCell>
      <TableCell className="sticky left-24 bg-background transition-colors group-hover:bg-muted">
        {props.team}
      </TableCell>
      {props.children}
    </TableRow>
  )
}

function TeamLabel(props: { team: Team }) {
  return (
    <span className="flex w-max items-center gap-2">
      <TeamLogo team={props.team} alt="" className="size-5 object-contain" />
      <span className="sr-only sm:not-sr-only">{getTeamName(props.team)}</span>
    </span>
  )
}

export default function PlayerHistoryTable(props: {
  playerHistory: PlayerStint[]
  draft?: DraftRecord
}) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const open = (stint: PlayerStint) => {
    dispatch(setPinnedTeams([stint.team]))
    navigate('/' + stint.season)
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="sticky left-0 w-24 min-w-24 bg-background">
            Season
          </TableHead>
          <TableHead className="sticky left-24 bg-background">Team</TableHead>
          <TableHead
            title="Best playoff finish with this team"
            className="text-center"
          >
            Playoffs
          </TableHead>
          <StatHeads />
          <TableHead>Awards</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {props.playerHistory.map((stint) => (
          <Fragment key={stint.season + stint.team}>
            {stint.player && (
              <HistoryRow
                label={`${getTeamName(stint.team)} ${stint.season} season`}
                season={stint.season}
                team={<TeamLabel team={stint.team} />}
                onOpen={() => open(stint)}
              >
                <TableCell className="text-center">
                  {stint.playoff && (
                    <span
                      role="img"
                      aria-label={PLAYOFF_MEDALS[stint.playoff].label}
                      title={PLAYOFF_MEDALS[stint.playoff].label}
                    >
                      {PLAYOFF_MEDALS[stint.playoff].icon}
                    </span>
                  )}
                </TableCell>
                <StatCells player={stint.player} />
                <TableCell>
                  <AwardBadges codes={stint.player.awards} />
                </TableCell>
              </HistoryRow>
            )}
            {stint.postseason && (
              <HistoryRow
                label={`${getTeamName(stint.team)} ${stint.season} playoffs`}
                season={
                  <>
                    {!stint.player && <span>{stint.season}</span>}
                    <span className="block pl-4 font-normal text-muted-foreground">
                      Playoffs
                    </span>
                  </>
                }
                team={
                  stint.player ? (
                    <span className="sr-only">{getTeamName(stint.team)}</span>
                  ) : (
                    <TeamLabel team={stint.team} />
                  )
                }
                onOpen={() => open(stint)}
              >
                <TableCell />
                <StatCells
                  player={stint.postseason}
                  comparedTo={stint.player}
                  rateSmallSamples
                />
                <TableCell />
              </HistoryRow>
            )}
          </Fragment>
        ))}
        {props.draft && <DraftRow draft={props.draft} />}
      </TableBody>
    </Table>
  )
}
