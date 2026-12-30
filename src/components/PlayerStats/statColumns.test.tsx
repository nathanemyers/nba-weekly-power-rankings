import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { ROSTERS } from 'test/fixtures'
import { Team } from 'types'
import { StatCells } from './statColumns'

afterEach(cleanup)

it('colors a postseason BPM and marks how it changed from the regular season', () => {
  const regular = ROSTERS[Team.Boston]![0]
  render(
    <table>
      <tbody>
        <tr>
          <StatCells
            player={{ ...regular, g: 4, bpm: -3.4 }}
            comparedTo={regular}
            rateSmallSamples
          />
        </tr>
      </tbody>
    </table>
  )
  const cell = screen.getAllByRole('cell').at(-1)!
  expect(cell).toHaveTextContent('-3.4')
  expect(cell).toHaveAttribute('data-rating', 'poor')
  expect(
    within(cell).getByRole('img', {
      name: 'Down from 2.1 in the regular season',
    })
  ).toBeInTheDocument()
})
