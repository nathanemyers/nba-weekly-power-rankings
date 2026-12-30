import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { loadChartSeason, saveChartSeason } from './lastChartSeason'

vi.mock(
  'data/seasons',
  async () => (await import('test/mockSeasons')).mockSeasons
)

beforeEach(() => sessionStorage.clear())
afterEach(() => vi.restoreAllMocks())

it('returns the season saved last', () => {
  saveChartSeason('long')
  saveChartSeason('short')
  expect(loadChartSeason()).toBe('short')
})

it('falls back to the latest season when nothing valid is saved', () => {
  expect(loadChartSeason()).toBe('long')
  saveChartSeason('1899-00')
  expect(loadChartSeason()).toBe('long')
})

it('works when storage is blocked', () => {
  const blocked = () => {
    throw new Error('blocked')
  }
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
  expect(() => saveChartSeason('short')).not.toThrow()
  expect(loadChartSeason()).toBe('long')
})
