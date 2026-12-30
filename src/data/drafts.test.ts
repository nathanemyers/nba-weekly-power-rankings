import { beforeEach, expect, it, vi } from 'vitest'

beforeEach(() => {
  vi.resetModules()
  vi.doUnmock('data/drafts.json')
})

const PICK = { year: 1998, round: 1, pick: 10, team: 'Boston Celtics', teamId: 'bos' }
const load = async (raw: unknown, id: string) => {
  vi.doMock('data/drafts.json', () => ({ default: raw }))
  return (await import('./drafts')).loadDraft(id)
}

it("finds a player's record", async () => {
  const raw = { piercpa01: PICK, hasleud01: { undrafted: true } }
  expect(await load(raw, 'piercpa01')).toEqual(PICK)
  expect(await load(raw, 'hasleud01')).toEqual({ undrafted: true })
})

it('returns nothing for a player without a record', async () => {
  expect(await load({ piercpa01: PICK }, 'zzzzzz99')).toBeUndefined()
})

it('returns nothing and logs when the file is invalid', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const bad = { piercpa01: { ...PICK, round: 0 } }
  expect(await load(bad, 'piercpa01')).toBeUndefined()
  expect(error).toHaveBeenCalledOnce()
  error.mockRestore()
})
