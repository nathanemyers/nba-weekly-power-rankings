import { z } from 'zod'
import { DraftsSchema, type DraftRecord } from 'schemas/draft'

export function parseDrafts(raw: unknown): Record<string, DraftRecord> {
  const result = DraftsSchema.safeParse(raw)
  if (result.success) return result.data
  console.error(
    `Draft records failed validation:\n${z.prettifyError(result.error)}`
  )
  return {}
}

let drafts: Promise<Record<string, DraftRecord>> | undefined

/** A player's draft record, or undefined if it is not known or fails to load. */
export async function loadDraft(
  playerId: string
): Promise<DraftRecord | undefined> {
  drafts ??= import('data/drafts.json')
    .then((mod) => parseDrafts(mod.default))
    .catch((error: unknown) => {
      drafts = undefined
      console.error(error)
      return {}
    })
  const records = await drafts
  return Object.hasOwn(records, playerId) ? records[playerId] : undefined
}
