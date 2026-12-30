import { Link } from 'react-router'
import BpmMinimap from 'components/BpmMinimap/BpmMinimap'
import TeamLogo from 'components/TeamLogo'
import { TableCell, TableRow } from 'components/ui/table'
import type { DraftSelection } from 'schemas/draftClass'
import { getTeamName, type Team } from 'types'

function TeamLogos(props: { teams: Team[] }) {
  return (
    <ul className="flex flex-wrap gap-1">
      {props.teams.map((team, i) => (
        <li key={i}>
          <TeamLogo
            team={team}
            alt={getTeamName(team)}
            title={getTeamName(team)}
            className="size-5 object-contain"
          />
        </li>
      ))}
    </ul>
  )
}

interface DraftPickRowProps {
  selection: DraftSelection
  draftYear: number
  latestSeason: string
}

export default function DraftPickRow(props: DraftPickRowProps) {
  const { pick, name, team, teamId, playerId, age, career } = props.selection

  return (
    <TableRow className="hover:bg-transparent">
      <TableCell className="text-right text-muted-foreground tabular-nums">
        {pick}
      </TableCell>
      <TableCell className="sticky left-0 bg-background whitespace-normal">
        {career ? (
          <Link
            to={'/playerHistory/' + playerId}
            className="cursor-pointer font-medium hover:underline"
          >
            {name}
          </Link>
        ) : (
          <span className="font-medium">{name}</span>
        )}
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <TeamLogo team={teamId} alt="" className="size-4 object-contain" />
          {team}
        </div>
      </TableCell>
      <TableCell className="text-right tabular-nums">{age ?? '–'}</TableCell>
      {career ? (
        <>
          <TableCell>
            <BpmMinimap
              seasons={career.seasons}
              draftYear={props.draftYear}
              latestSeason={props.latestSeason}
            />
          </TableCell>
          <TableCell className="whitespace-normal">
            <TeamLogos teams={career.teams} />
          </TableCell>
          <TableCell className="text-right tabular-nums">
            {career.seasons.length}
          </TableCell>
          <TableCell>
            {career.retired ?? <span className="text-rank-up">Active</span>}
          </TableCell>
          <TableCell className="whitespace-normal">
            {career.titles.length > 0 && <TeamLogos teams={career.titles} />}
          </TableCell>
        </>
      ) : (
        <TableCell colSpan={5} className="text-muted-foreground">
          Has not played in the NBA
        </TableCell>
      )}
    </TableRow>
  )
}
