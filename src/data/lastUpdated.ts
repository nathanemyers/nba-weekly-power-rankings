import { z } from 'zod'
import raw from 'data/last-updated.json'
import { LastUpdatedSchema } from 'schemas/lastUpdated'

export function parseLastUpdated(value: unknown): string | undefined {
  const result = LastUpdatedSchema.safeParse(value)
  if (result.success) return result.data.date
  console.error(
    `Last updated date failed validation:\n${z.prettifyError(result.error)}`
  )
  return undefined
}

export const lastUpdated = parseLastUpdated(raw)
