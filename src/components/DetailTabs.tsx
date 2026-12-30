import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { z } from 'zod'
import { useAppSelector } from '@/store/hooks'
import { getSinglePinnedTeam } from '@/store/slices/chart'
import { useSeason } from '@/hooks/useSeason'
import {
  getSeasonStorylines,
  getTeamRankings,
  getTeamStorylines,
} from '@/data/seasonData'
import { getSeasonAwardGroups } from '@/data/awards'
import { getDraftYear } from '@/data/draftClasses'
import DraftPane from './DraftPane/DraftPane'
import TeamStorylinesPane from './TeamStorylinesPane'
import RankSwings from './RankSwings'
import RosterPane from './RosterPane'
import SeasonAwardsPane from './SeasonAwardsPane'
import SeasonStorylinesPane from './SeasonStorylinesPane'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'

const DetailTabSchema = z.enum([
  'storylines',
  'trends',
  'roster',
  'awards',
  'draft',
])
type DetailTabId = z.infer<typeof DetailTabSchema>

const TABS: { id: DetailTabId; label: string }[] = [
  { id: 'storylines', label: 'Storylines' },
  { id: 'trends', label: 'Trends' },
  { id: 'roster', label: 'Roster' },
  { id: 'awards', label: 'Awards' },
  { id: 'draft', label: 'Draft' },
]

const PINNED_ORDER: DetailTabId[] = [
  'storylines',
  'roster',
  'trends',
  'awards',
  'draft',
]
const UNPINNED_ORDER: DetailTabId[] = [
  'storylines',
  'awards',
  'trends',
  'draft',
]

const scrollToTop = (element: HTMLElement | null) => element?.scrollIntoView()

export default function DetailTabs() {
  const [searchParams] = useSearchParams()
  const linkedTab = DetailTabSchema.safeParse(searchParams.get('tab')).data
  const [chosenTab, setChosenTab] = useState(linkedTab)
  const season = useSeason()
  const team = useAppSelector(getSinglePinnedTeam)
  const draftYear = getDraftYear(season)

  const isAvailable: Record<DetailTabId, boolean> = {
    storylines: team
      ? getTeamStorylines(season, team).length > 0
      : getSeasonStorylines(season).length > 0,
    trends: season.teams.length > 0,
    roster: !!team && !!getTeamRankings(season, team)?.roster?.length,
    awards: getSeasonAwardGroups(season).length > 0,
    draft: draftYear !== undefined,
  }

  const defaultTab = (team ? PINNED_ORDER : UNPINNED_ORDER).find(
    (id) => isAvailable[id]
  )
  const shownTab = chosenTab && isAvailable[chosenTab] ? chosenTab : defaultTab
  if (!shownTab) return null

  // Short tabs fill a screen so switching from a long tab doesn't shrink the page and jump the scroll

  return (
    <Tabs
      ref={linkedTab && scrollToTop}
      value={shownTab}
      onValueChange={(value) => setChosenTab(value as DetailTabId)}
    >
      <TabsList className="w-full">
        {TABS.map((tab) => (
          <TabsTrigger
            key={tab.id}
            value={tab.id}
            disabled={!isAvailable[tab.id]}
            className="cursor-pointer"
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="storylines" className="min-h-svh pt-2">
        {team ? <TeamStorylinesPane /> : <SeasonStorylinesPane />}
      </TabsContent>
      <TabsContent value="trends" className="min-h-svh pt-2">
        <RankSwings />
      </TabsContent>
      <TabsContent value="roster" className="pt-2">
        <RosterPane />
      </TabsContent>
      <TabsContent value="awards" className="pt-2">
        <SeasonAwardsPane />
      </TabsContent>
      <TabsContent value="draft" className="min-h-svh pt-2">
        {draftYear && <DraftPane year={draftYear} />}
      </TabsContent>
    </Tabs>
  )
}
