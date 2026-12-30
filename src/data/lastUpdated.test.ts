import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { parseLastUpdated } from './lastUpdated'

let errorSpy: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  errorSpy.mockRestore()
})

describe('parseLastUpdated', () => {
  it('returns a valid date', () => {
    expect(parseLastUpdated({ date: '2026-12-11' })).toBe('2026-12-11')
    expect(errorSpy).not.toHaveBeenCalled()
  })

  it.each([
    ['a missing date', {}],
    ['text that is not a date', { date: 'nope' }],
    ['an impossible date', { date: '2026-02-30' }],
    ['no data', null],
  ])('returns undefined and logs an error for %s', (_, raw) => {
    expect(parseLastUpdated(raw)).toBeUndefined()
    expect(errorSpy).toHaveBeenCalledTimes(1)
  })
})
