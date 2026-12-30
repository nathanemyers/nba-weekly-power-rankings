import { z } from 'zod'
import { Team } from '../types/nba'

const SeasonNameSchema = z.string().regex(/^\d{4}-\d{2}$/)

const CareerSeasonSchema = z.object({
  season: SeasonNameSchema,
  g: z.int().min(1),
  mpg: z.number().min(0),
  bpm: z.number().nullable(),
})

const CareerSchema = z.object({
  seasons: z.array(CareerSeasonSchema),
  teams: z.array(z.enum(Team)).min(1),
  // The team each championship was won with, oldest first
  titles: z.array(z.enum(Team)),
  // The year the last season ended; missing for active players
  retired: z.int().optional(),
})

const DraftSelectionSchema = z
  .object({
    round: z.int().min(1),
    pick: z.int().min(1),
    name: z.string().min(1),
    // The name at the time of the draft, and the franchise it is today
    team: z.string().min(1),
    teamId: z.enum(Team),
    playerId: z.string().min(1).optional(),
    // On draft night; missing if the birth date is not known
    age: z.int().min(16).max(40).optional(),
    // Missing for a player who never played in the NBA
    career: CareerSchema.optional(),
  })
  .refine((selection) => !selection.career || selection.playerId, {
    message: 'A selection with a career must have a player ID',
  })

// Output of scripts/build-rankings.mjs, one file per draft year
export const DraftClassSchema = z.object({
  year: z.int().min(2004),
  latestSeason: SeasonNameSchema,
  picks: z.array(DraftSelectionSchema).min(1),
})

export type CareerSeason = z.infer<typeof CareerSeasonSchema>
export type Career = z.infer<typeof CareerSchema>
export type DraftSelection = z.infer<typeof DraftSelectionSchema>
export type DraftClass = z.infer<typeof DraftClassSchema>
