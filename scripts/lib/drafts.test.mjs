import { describe, expect, it } from 'vitest'
import { draftRecords, matchOrigins, parseDraftPage, parsePickOrigins } from './drafts.mjs'

const heading = (round) => `<tr class="over_header"><th></th><th colspan="4">Round ${round}</th></tr>`
const pickRow = (overall, abbr, team, id, name) =>
  `<tr ><th data-stat="ranker" >${overall}</th><td data-stat="pick_overall" csk="${overall}" ><a href="/x">${overall}</a></td>` +
  `<td data-stat="team_id" ><a href="/teams/${abbr}/draft.html" title="${team}">${abbr}</a></td>` +
  `<td data-stat="player" >${id ? `<a href='/players/${id[0]}/${id}.html'>${name}</a>` : name}</td></tr>`
const page = (...rows) => `<table id="stats"><tbody>${rows.join('\n')}</tbody></table>`

describe('parseDraftPage', () => {
  it('reads picks and counts position within the round across numbering gaps', () => {
    const html = page(
      heading(1), pickRow(27, 'LAL', 'Los Angeles Lakers', 'aaaaa01', 'A'), heading(1), pickRow(28, 'SAC', 'Sacramento Kings', 'bbbbb01', 'B'),
      heading(2), pickRow(30, 'SEA', 'Seattle SuperSonics', null, 'Steve Never'),
    )
    expect(parseDraftPage(html, 2002).map(({ round, pick, overall }) => [round, pick, overall])).toEqual([[1, 1, 27], [1, 2, 28], [2, 1, 30]])
    expect(parseDraftPage(html, 2002)[2]).toEqual({ round: 2, pick: 1, overall: 30, team: 'Seattle SuperSonics', playerId: null, name: 'Steve Never' })
  })

  it('throws when there are no picks', () => {
    expect(() => parseDraftPage(page(heading(1)), 2002)).toThrow(/no picks/)
  })
})

const wikiRow = (round, pick, name, team) => `|-\n|style="text-align:center;"|${round}\n|style="text-align:center;"|${pick}\n|${name}\n|PG\n|{{flag|United States}}\n|${team}\n|[[Duke]]`
const article = (...rows) => `intro\n{| class="wikitable"\n! Round\n! Pick\n! Player\n${rows.join('\n')}\n|}\nend`

describe('parsePickOrigins', () => {
  it('reads the first owner of each traded pick', () => {
    const wikitext = article(
      wikiRow(1, 1, '[[Markelle Fultz]]', '[[Philadelphia 76ers]] {{small|(from [[Brooklyn Nets|Brooklyn]] via Boston)}}{{refn|group=A|Sent (from X) {{cite|a}}}}'),
      wikiRow(1, 2, '[[Lonzo Ball]]', '[[Los Angeles Lakers]]'),
      wikiRow(1, 3, '[[Jayson Tatum]]*<sup>~</sup>', '[[Boston Celtics]]<br /><small>(from Sacramento, traded to Boston)</small><ref>(from Y)</ref>'),
      wikiRow(1, 9, '{{sortname|Jakob|Pöltl||Poeltl}}', '[[Toronto Raptors]] (from L.A. Clippers)'),
    )
    expect(parsePickOrigins(wikitext)).toEqual([
      { overall: 1, name: 'Markelle Fultz', from: 'Brooklyn' },
      { overall: 3, name: 'Jayson Tatum', from: 'Sacramento' },
      { overall: 9, name: 'Jakob Pöltl', from: 'L.A. Clippers' },
    ])
  })

  it('skips forfeited picks and tables that are not the draft', () => {
    expect(parsePickOrigins(article(wikiRow(2, 55, 'Forfeited', '(from Miami; forfeited)')))).toEqual([])
    expect(parsePickOrigins(article(wikiRow(1, 1, 'A', '(from Miami)')).replace('! Pick', '! Date'))).toEqual([])
  })
})

const pick = (overall, team, playerId, name) => ({ round: 1, pick: overall, overall, team, playerId, name })

describe('matchOrigins', () => {
  const match = (year, team, name, from) =>
    matchOrigins({ year, picks: [pick(3, team, 'x', 'Tim Hardaway Jr.')] }, [{ overall: 3, name, from }])

  it("uses the owner's name in the draft year", () => {
    expect(match(2003, 'Boston Celtics', 'Tim Hardaway, Jr.*', 'New Jersey').owners).toEqual({ 3: 'New Jersey Nets' })
    expect(match(2010, 'Boston Celtics', 'Tim Hardaway', 'Charlotte').owners).toEqual({ 3: 'Charlotte Bobcats' })
    expect(match(2016, 'Boston Celtics', 'Tim Hardaway', 'the Brooklyn Nets').owners).toEqual({ 3: 'Brooklyn Nets' })
  })

  it('leaves out an owner that is the drafting team', () => {
    expect(match(2006, 'New Orleans/Oklahoma City Hornets', 'Tim Hardaway', 'New Orleans')).toEqual({ owners: {}, skipped: [] })
  })

  it('reports unknown teams, mismatched names and missing picks', () => {
    expect(match(2016, 'Boston Celtics', 'Tim Hardaway', 'LA')).toMatchObject({ owners: {}, skipped: [expect.stringContaining('unknown team "LA"')] })
    expect(match(2016, 'Boston Celtics', 'Someone Else', 'Utah').skipped[0]).toContain('"Someone Else" on Wikipedia')
    expect(matchOrigins({ year: 2016, picks: [] }, [{ overall: 3, name: 'A', from: 'Utah' }]).skipped[0]).toContain('no pick')
  })
})

describe('draftRecords', () => {
  const drafts = [1986, 1984, 1985].map((year) => ({
    year,
    picks: [pick(1, 'Utah Jazz', year === 1985 ? 'once01' : 'twice01', 'A')],
  }))

  it('records picks, the latest of two drafts, and undrafted players', () => {
    const origins = { 1985: { picks: [{ overall: 1, name: 'A', from: 'Boston' }] } }
    expect(draftRecords(drafts, origins, { once01: 1985, twice01: 1986, never01: 1986 })).toEqual({
      never01: { undrafted: true },
      once01: { year: 1985, round: 1, pick: 1, team: 'Utah Jazz', teamId: 'uta', from: 'Boston Celtics' },
      twice01: { year: 1986, round: 1, pick: 1, team: 'Utah Jazz', teamId: 'uta' },
    })
  })

  it('corrects a team name dropped years before, but keeps one from the year before', () => {
    const team = (year, name) => {
      const years = Array.from({ length: year - 1983 }, (_, i) => ({ year: 1984 + i, picks: [] }))
      years.at(-1).picks = [pick(1, name, 'a01', 'A')]
      return draftRecords(years, {}, { a01: year }).a01.team
    }
    expect(team(2026, 'Charlotte Bobcats')).toBe('Charlotte Hornets')
    expect(team(2012, 'New Jersey Nets')).toBe('New Jersey Nets')
    expect(team(2006, 'New Orleans/Oklahoma City Hornets')).toBe('New Orleans/Oklahoma City Hornets')
    expect(() => team(2012, 'Nowhere Nobodies')).toThrow(/unknown team/)
  })

  it('leaves out players when a draft they could have been in is missing', () => {
    expect(draftRecords(drafts, {}, { later01: 1987 })).toEqual({})
    expect(draftRecords(drafts.filter((draft) => draft.year !== 1985), {}, { never01: 1986 })).toEqual({})
  })
})
