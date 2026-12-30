import { expect, it } from 'vitest'
import { ageOn, parsePlayerIndex, parsePlayerPage } from './birthdates.mjs'

it('reads birth dates from the player index and skips rows without one', () => {
  const row = (id, cell) => `<tr ><th scope="row" data-append-csv="${id}" data-stat="player" >X</th>${cell}</tr>`
  const html =
    '<tr><th data-stat="player">Player</th></tr>' +
    row('curryst01', '<td class="left " data-stat="birth_date" csk="19880314" >March 14, 1988</td>') +
    row('unknown01', '<td class="left " data-stat="birth_date" ></td>')
  expect(parsePlayerIndex(html)).toEqual({ curryst01: '1988-03-14' })
})

it('reads the birth date on a player page', () => {
  expect(parsePlayerPage('<span id="necro-birth" data-birth="1987-11-15">')).toBe('1987-11-15')
  expect(parsePlayerPage('<p>No date</p>')).toBeNull()
})

it('turns a year older on the birthday', () => {
  expect(ageOn('1988-06-24', '2009-06-25')).toBe(21)
  expect(ageOn('1988-06-25', '2009-06-25')).toBe(21)
  expect(ageOn('1988-06-26', '2009-06-25')).toBe(20)
})
