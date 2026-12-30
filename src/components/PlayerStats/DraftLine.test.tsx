import { afterEach, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import DraftLine from './DraftLine'
import type { DraftRecord } from 'schemas/draft'

afterEach(cleanup)

const text = (draft?: DraftRecord) =>
  render(<DraftLine draft={draft} />).container.textContent
const drafted = { year: 2009, round: 1, pick: 7, team: 'Golden State Warriors' }

it('describes a pick', () => {
  expect(text(drafted)).toBe(
    '2009 draft: 7th pick, first round, by the Golden State Warriors'
  )
})

it.each([
  ['Brooklyn Nets', "with the Brooklyn Nets' pick"],
  ['Utah Jazz', "with the Utah Jazz's pick"],
])("names the pick's first owner, %s", (from, ending) => {
  expect(text({ ...drafted, from })).toBe(
    `2009 draft: 7th pick, first round, by the Golden State Warriors ${ending}`
  )
})

it.each([
  [1, '1st'],
  [2, '2nd'],
  [3, '3rd'],
  [11, '11th'],
  [12, '12th'],
  [13, '13th'],
  [22, '22nd'],
])('writes pick %i as %s', (pick, ordinal) => {
  expect(text({ ...drafted, round: 2, pick })).toContain(
    `${ordinal} pick, second round`
  )
})

it('says when a player went undrafted', () => {
  expect(text({ undrafted: true })).toBe('Undrafted')
})

it('shows nothing when the draft is not known', () => {
  expect(text(undefined)).toBe('')
})
