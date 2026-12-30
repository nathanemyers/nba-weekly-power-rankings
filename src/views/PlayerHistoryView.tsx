import { Suspense, use } from 'react'
import { useLoaderData } from 'react-router'
import NotFoundCard from '@/components/NotFoundCard'
import PlayerHistoryTable from '@/components/PlayerStats/PlayerHistoryTable'
import BackToChartButton from '@/components/PlayerStats/BackToChartButton'
import DraftLine from '@/components/PlayerStats/DraftLine'
import PlayerSearch from '@/components/PlayerStats/PlayerSearch'
import RatingKey from 'components/PlayerStats/RatingKey'
import type { PlayerStint, PlayerSummary } from '@/data/playerHistory'
import CareerHighlights from '@/components/PlayerStats/CareerHighlights'
import type { DraftRecord } from 'schemas/draft'
import { pageTitle, SITE_NAME } from '@/constants'

type PlayerHistoryLoaderData = {
  playerId: string
  chartSeason?: string
  draft: Promise<DraftRecord | undefined>
  playerHistory: Promise<PlayerStint[]>
  allPlayers: Promise<PlayerSummary[]>
  playerSummary: Promise<PlayerSummary>
}

function PlayerHistoryContent(props: {
  draft: Promise<DraftRecord | undefined>
  playerHistory: Promise<PlayerStint[]>
  playerSummary: Promise<PlayerSummary>
}) {
  const playerHistory = use(props.playerHistory)
  const playerSummary = use(props.playerSummary)
  const draft = use(props.draft)
  if (!playerHistory.length)
    return (
      <>
        <title>{SITE_NAME}</title>
        <NotFoundCard message="Player not found" />
      </>
    )

  const name = (playerHistory[0].player ?? playerHistory[0].postseason)?.name ?? ''

  return (
    <div className="flex flex-col">
      <title>{pageTitle(name)}</title>
      <div className="mb-4 flex flex-col gap-1">
        <h1 className="text-2xl sm:text-4xl">{name}</h1>
        <DraftLine draft={draft} />
      </div>
      <div className="mb-6">
        <CareerHighlights player={playerSummary} limit={10} />
      </div>
      <div className="flex justify-end">
        <RatingKey />
      </div>
      <div className="mt-2">
        <PlayerHistoryTable playerHistory={playerHistory} />
      </div>
    </div>
  )
}

export default function PlayerHistoryView() {
  const { chartSeason, draft, playerHistory, allPlayers, playerSummary } =
    useLoaderData() as PlayerHistoryLoaderData

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackToChartButton season={chartSeason} />
        <Suspense>
          <div className="w-full sm:w-auto">
            <PlayerSearch players={allPlayers} />
          </div>
        </Suspense>
      </div>
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <PlayerHistoryContent
          draft={draft}
          playerHistory={playerHistory}
          playerSummary={playerSummary}
        />
      </Suspense>
    </div>
  )
}
