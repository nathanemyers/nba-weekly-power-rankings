import { z } from 'zod'
import { draftClassLoaders } from 'data/draft-classes'
import { DraftClassSchema, type DraftClass } from 'schemas/draftClass'
import { playoffYear } from './playerHistory'
import type { Season } from './seasonData'

/** The year of the draft held right after a completed season, or undefined if there is no class to show. */
export function getDraftYear(season: Season): number | undefined {
  const year = playoffYear(season.name)
  return season.completed && Object.hasOwn(draftClassLoaders, year)
    ? year
    : undefined
}

function parseDraftClass(year: number, raw: unknown): DraftClass | undefined {
  const result = DraftClassSchema.safeParse(raw)
  if (result.success) return result.data
  console.error(
    `Draft class ${year} failed validation:\n${z.prettifyError(result.error)}`
  )
  return undefined
}

// Failures stay cached too, since a new promise on every render would suspend forever
const cache: Record<number, Promise<DraftClass | undefined>> = {}

/** Loads one draft class, or resolves to undefined if it is missing, fails to load or is invalid. */
export function loadDraftClass(year: number): Promise<DraftClass | undefined> {
  cache[year] ??= Promise.resolve(draftClassLoaders[year]?.())
    .then((mod) => mod && parseDraftClass(year, mod.default))
    .catch((error: unknown) => {
      console.error(error)
      return undefined
    })
  return cache[year]
}
