import { afterEach, describe, expect, it, vi } from 'vitest'
import { getDraftPath, getDraftYear, loadDraftClass } from './draftClasses'
import { DRAFT_CLASS } from 'test/draftClassFixtures'
import type { Season } from './seasonData'
import { DataSource } from 'types'

vi.mock('data/draft-classes', async () => {
  const { DRAFT_CLASS, mockDraftClassModule } =
    await import('test/draftClassFixtures')
  return mockDraftClassModule({
    2009: DRAFT_CLASS,
    2010: { ...DRAFT_CLASS, picks: [] },
    2011: new Error('offline'),
  })
})

const season = (name: string, completed = true): Season => ({
  name,
  completed,
  source: DataSource.NBA,
  teams: [],
  maxWeek: 1,
  storylines: [],
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('getDraftYear', () => {
  it('is the year a completed season ended', () => {
    expect(getDraftYear(season('2008-09'))).toBe(2009)
  })

  it('is undefined in progress, without a class, or for other names', () => {
    expect(getDraftYear(season('2008-09', false))).toBeUndefined()
    expect(getDraftYear(season('2004-05'))).toBeUndefined()
    expect(getDraftYear(season('long'))).toBeUndefined()
  })
})

it('gives the Draft tab address only for years with a class', () => {
  expect(getDraftPath(2009)).toBe('/2008-09?tab=draft')
  expect(getDraftPath(2003)).toBeUndefined()
})

describe('loadDraftClass', () => {
  it('loads a class once', async () => {
    expect(await loadDraftClass(2009)).toEqual(DRAFT_CLASS)
    expect(loadDraftClass(2009)).toBe(loadDraftClass(2009))
  })

  it.each([
    ['invalid', 2010],
    ['failing', 2011],
  ])('logs an %s class once and keeps the result', async (_, year) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const first = loadDraftClass(year)
    expect(await first).toBeUndefined()
    expect(loadDraftClass(year)).toBe(first)
    expect(error).toHaveBeenCalledOnce()
  })

  it('is undefined for a year without a class', async () => {
    expect(await loadDraftClass(1999)).toBeUndefined()
  })
})
