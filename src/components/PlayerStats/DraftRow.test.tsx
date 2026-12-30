import { afterEach, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import DraftRow from './DraftRow'
import type { DraftRecord } from 'schemas/draft'
import { Team } from 'types'

afterEach(cleanup)

const cells = (draft: DraftRecord) =>
  render(
    <table>
      <tbody>
        <DraftRow draft={draft} />
      </tbody>
    </table>
  )
    .getAllByRole('cell')
    .map((cell) => cell.textContent)

const drafted = {
  year: 2007,
  round: 1,
  pick: 2,
  team: 'Seattle SuperSonics',
  teamId: Team.OklahomaCity,
}

it('lists year, team, round and pick', () => {
  expect(cells(drafted)).toEqual([
    '2007',
    'Seattle SuperSonics',
    '',
    'Drafted 1st Round 2nd pick',
  ])
})

it.each([
  ['Brooklyn Nets', "Drafted 1st Round 2nd pick (Brooklyn Nets' pick)"],
  ['Utah Jazz', "Drafted 1st Round 2nd pick (Utah Jazz's pick)"],
])("names the pick's first owner, %s", (from, expected) => {
  expect(cells({ ...drafted, from })[3]).toBe(expected)
})

it('says when a player went undrafted', () => {
  expect(cells({ undrafted: true })).toEqual(['Undrafted', '', '', ''])
})
