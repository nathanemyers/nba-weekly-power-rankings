import { describe, expect, it } from 'vitest'
import { easternDate, findNewWeeks } from './refresh.mjs'

const row = (season, week, slug = `power-rankings-${season}-week-${week}`) => ({
  slug,
  title: `Power Rankings, Week ${week}`,
  season,
  week,
  hasStructuredRankings: true,
})

describe('findNewWeeks', () => {
  it('finds nothing when the index did not change', () => {
    const index = [row('2026-27', 4), row('2025-26', 6, 'power-rankings-2025-26-week-6_v2')]
    expect(findNewWeeks(index, index)).toBeNull()
  })

  it('ignores new articles that are not ranked weeks', () => {
    const after = [
      { ...row('2026-27', null, 'offseason'), title: 'Offseason Power Rankings' },
      { ...row('2026-27', 5, 'fantasy'), hasStructuredRankings: false },
    ]
    expect(findNewWeeks([], after)).toBeNull()
  })

  it('lists only the added weeks, in number order', () => {
    const before = [row('2026-27', 8)]
    const after = [row('2026-27', 10), row('2026-27', 9), ...before]
    expect(findNewWeeks(before, after)).toEqual({ season: '2026-27', weeks: [9, 10] })
  })

  it('recognizes a week published under a _v2 slug', () => {
    const after = [row('2026-27', 6, 'power-rankings-2026-27-week-6_v2')]
    expect(findNewWeeks([], after)).toEqual({ season: '2026-27', weeks: [6] })
  })

  it('reports the newest season and lists a repeated week once', () => {
    const after = [row('2026-27', 1), row('2026-27', 1, 'power-rankings-2026-27-week-1-v2'), row('2025-26', 25)]
    expect(findNewWeeks([], after)).toEqual({ season: '2026-27', weeks: [1] })
  })
})

describe('easternDate', () => {
  it.each([
    ['2026-12-30T00:19:36Z', '2026-12-29'],
    ['2026-07-03T03:30:00Z', '2026-07-02'],
    ['2026-12-30T15:00:00Z', '2026-12-30'],
  ])('gives %s as %s', (moment, date) => {
    expect(easternDate(new Date(moment))).toBe(date)
  })
})
