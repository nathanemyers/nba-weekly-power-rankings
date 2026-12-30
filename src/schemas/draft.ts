import { z } from 'zod'
import { Team } from '../types/nba'

const DraftedSchema = z.object({
  year: z.int().min(1984),
  round: z.int().min(1),
  pick: z.int().min(1),
  // The name at the time of the draft, and the franchise it is today
  team: z.string().min(1),
  teamId: z.enum(Team),
  // The team the pick first belonged to, when known and not the drafting team
  from: z.string().min(1).optional(),
})

const UndraftedSchema = z.object({ undrafted: z.literal(true) })

export const DraftRecordSchema = z.union([DraftedSchema, UndraftedSchema])

// Output of scripts/build-rankings.mjs, keyed by player ID
export const DraftsSchema = z.record(z.string(), DraftRecordSchema)

export type DraftRecord = z.infer<typeof DraftRecordSchema>
