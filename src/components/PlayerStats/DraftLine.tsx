import { possessive } from '@/data/possessive'
import type { DraftRecord } from 'schemas/draft'

const ROUNDS = [
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'sixth',
  'seventh',
  'eighth',
  'ninth',
  'tenth',
]

const SUFFIXES: Record<string, string> = { one: 'st', two: 'nd', few: 'rd' }
const ordinalRules = new Intl.PluralRules('en-US', { type: 'ordinal' })
const ordinal = (n: number) => n + (SUFFIXES[ordinalRules.select(n)] ?? 'th')

function describe(draft: DraftRecord) {
  if ('undrafted' in draft) return 'Undrafted'
  const round = ROUNDS[draft.round - 1] ?? ordinal(draft.round)
  const pick = draft.from ? ` with the ${possessive(draft.from)} pick` : ''
  return `${draft.year} draft: ${ordinal(draft.pick)} pick, ${round} round, by the ${draft.team}${pick}`
}

export default function DraftLine(props: { draft?: DraftRecord }) {
  if (!props.draft) return null
  return <p className="text-muted-foreground">{describe(props.draft)}</p>
}
