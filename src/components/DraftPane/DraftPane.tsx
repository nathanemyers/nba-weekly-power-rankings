import { Suspense, use } from 'react'
import { loadDraftClass } from '@/data/draftClasses'
import {
  BPM_DESCRIPTION,
  MIN_RATED_GAMES,
  MIN_RATED_MINUTES,
} from 'components/PlayerStats/statRating'
import { Card, CardContent, CardHeader, CardTitle } from 'components/ui/card'
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from 'components/ui/table'
import DraftPickRow from './DraftPickRow'

function DraftClassList(props: { year: number }) {
  const draftClass = use(loadDraftClass(props.year))
  if (!draftClass)
    return (
      <p className="text-muted-foreground">Draft data could not be loaded.</p>
    )

  const { year, latestSeason, picks } = draftClass
  const rounds = picks
    .map((selection) => selection.round)
    .filter((round, i, all) => all.indexOf(round) === i)

  return (
    <section aria-label={`${year} NBA Draft`} className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold">{year} NBA Draft</h2>
        <p className="text-sm text-muted-foreground">
          Lines show +/- (Box Plus/Minus) by season, where 0 is a league-average
          player. Gray means under {MIN_RATED_GAMES} games or{' '}
          {MIN_RATED_MINUTES} minutes per game.
        </p>
      </div>
      {rounds.map((round) => (
        <Card key={round} className="bg-background">
          <CardHeader>
            <CardTitle>Round {round}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table
              aria-label={`Round ${round}`}
              className="min-w-208 table-fixed"
            >
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-12 text-right">Pick</TableHead>
                  <TableHead className="sticky left-0 w-40 bg-background sm:w-56">
                    Player
                  </TableHead>
                  <TableHead className="w-14 text-right">Age</TableHead>
                  <TableHead className="w-40" title={BPM_DESCRIPTION}>
                    +/-
                  </TableHead>
                  <TableHead>Teams</TableHead>
                  <TableHead className="w-16 text-right">Years</TableHead>
                  <TableHead className="w-20">Retired</TableHead>
                  <TableHead className="w-28">Titles</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {picks
                  .filter((selection) => selection.round === round)
                  .map((selection) => (
                    <DraftPickRow
                      key={selection.pick}
                      selection={selection}
                      draftYear={year}
                      latestSeason={latestSeason}
                    />
                  ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ))}
    </section>
  )
}

export default function DraftPane(props: { year: number }) {
  return (
    <Suspense
      fallback={<p className="text-muted-foreground">Loading draft…</p>}
    >
      <DraftClassList year={props.year} />
    </Suspense>
  )
}
