import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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
    'Drafted 1st Round 2nd pick',
  ])
})

it.each([
  ['Brooklyn Nets', "Drafted 1st Round 2nd pick (Brooklyn Nets' pick)"],
  ['Utah Jazz', "Drafted 1st Round 2nd pick (Utah Jazz's pick)"],
])("names the pick's first owner, %s", (from, expected) => {
  expect(cells({ ...drafted, from })[2]).toBe(expected)
})

it('says when a player went undrafted', () => {
  expect(cells({ undrafted: true })).toEqual(['Undrafted', '', ''])
})

it('opens by click or Enter only when it leads somewhere', async () => {
  const user = userEvent.setup()
  const onOpen = vi.fn()
  const table = (open?: () => void) => (
    <table>
      <tbody>
        <DraftRow draft={drafted} onOpen={open} />
      </tbody>
    </table>
  )
  const { rerender } = render(table(onOpen))
  await user.click(screen.getByRole('row', { name: 'Draft' }))
  screen.getByRole('row', { name: 'Draft' }).focus()
  await user.keyboard('{Enter}')
  expect(onOpen).toHaveBeenCalledTimes(2)
  rerender(table())
  expect(screen.getByRole('row', { name: 'Draft' })).not.toHaveAttribute(
    'tabindex'
  )
})
