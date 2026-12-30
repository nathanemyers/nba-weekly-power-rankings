import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { careerSummaries, draftClass } from './draft-classes.mjs'

const entry = (id, fields = {}) => ({ id, name: id, g: 50, mpg: 20, bpm: 1.5, ...fields })
const season = (name, rosters, rest = {}) => ({ season: name, rosters, ...rest })
const careerOf = (seasons, id = 'a') => careerSummaries(seasons)[id].career

describe('careerSummaries', () => {
  it('weights BPM by minutes and orders teams across a mid-season trade', () => {
    const career = careerOf([
      season('2009-10', {
        bos: [entry('a', { g: 10, mpg: 30, bpm: -3, joinedFrom: 'was' })],
        was: [entry('a', { g: 30, mpg: 30, bpm: 5, leftFor: 'bos' })],
      }),
    ])
    expect(career.seasons).toEqual([{ season: '2009-10', g: 40, mpg: 30, bpm: 3 }])
    expect(career.teams).toEqual(['was', 'bos'])
  })

  it('ignores stints without a BPM, and has none when every stint lacks one', () => {
    const [mixed, none] = careerOf([
      season('2009-10', {
        bos: [entry('a', { bpm: null, leftFor: 'was' })],
        was: [entry('a', { bpm: -1.2, joinedFrom: 'bos' })],
      }),
      season('2010-11', { was: [entry('a', { bpm: null })] }),
    ]).seasons
    expect(mixed.bpm).toBe(-1.2)
    expect(none.bpm).toBeNull()
  })

  it('lists a former team once and leaves out missed seasons', () => {
    const career = careerOf([
      season('2009-10', { bos: [entry('a')] }),
      season('2010-11', { was: [entry('a')] }),
      season('2011-12', { was: [entry('b')] }),
      season('2012-13', { bos: [entry('a')] }),
    ])
    expect(career.teams).toEqual(['bos', 'was'])
    expect(career.seasons.map((each) => each.season)).toEqual(['2009-10', '2010-11', '2012-13'])
  })

  it('counts a postseason-only final team as playing', () => {
    const career = careerOf([
      season('2016-17', { sac: [entry('a')] }),
      season('2017-18', { was: [entry('b')] }, { playoffStats: { was: [entry('a')] }, playoffs: { was: 'first-round' } }),
      season('2018-19', { was: [entry('b')] }, { playoffs: { was: 'champion' } }),
    ])
    expect(career.teams).toEqual(['sac', 'was'])
    expect(career.seasons).toHaveLength(1)
    expect(career.retired).toBe(2018)
  })

  it('counts titles only with a postseason appearance', () => {
    const seasons = [
      season('2009-10', { bos: [entry('a'), entry('b')] }, { playoffStats: { bos: [entry('a')] }, playoffs: { bos: 'champion' } }),
      season('2010-11', { bos: [entry('a'), entry('b')] }, { playoffStats: { bos: [entry('a')] }, playoffs: { bos: 'finals' } }),
      season('2011-12', { bos: [entry('a')] }, { playoffStats: { bos: [entry('a')] }, playoffs: { bos: 'conf-finals' } }),
    ]
    expect(careerOf(seasons)).toMatchObject({ titles: ['bos'] })
    expect(careerOf(seasons, 'b')).toMatchObject({ titles: [] })
  })

  it('retires only players who missed the newest finished season', () => {
    const finished = { playoffs: { bos: 'champion' } }
    const summaries = careerSummaries([
      season('2009-10', { bos: [entry('gone'), entry('stayed')] }, finished),
      season('2010-11', { bos: [entry('stayed')] }, finished),
      season('2011-12', { bos: [entry('rookie')] }),
    ])
    expect(summaries.gone.career.retired).toBe(2010)
    expect(summaries.stayed.career.retired).toBeUndefined()
    expect(summaries.rookie.career.retired).toBeUndefined()
  })
})

describe('draftClass', () => {
  const pick = (number, playerId, name = playerId) => ({
    round: 1,
    pick: number,
    overall: number,
    team: 'New Jersey Nets',
    playerId,
    name,
  })
  const summaries = careerSummaries([season('2009-10', { bkn: [entry('a', { name: 'New Name' })] })])

  it('lists picks with and without a career and skips forfeited ones', () => {
    const result = draftClass({ year: 2009, picks: [pick(1, 'a', 'Old Name'), pick(2, null, ''), pick(3, 'b')] }, summaries, '2009-10')
    expect(result).toMatchObject({ year: 2009, latestSeason: '2009-10' })
    expect(result.picks).toEqual([
      { round: 1, pick: 1, name: 'New Name', team: 'New Jersey Nets', teamId: 'bkn', playerId: 'a', career: summaries.a.career },
      { round: 1, pick: 3, name: 'b', team: 'New Jersey Nets', teamId: 'bkn', playerId: 'b' },
    ])
  })

  it('adds ages on draft night when the birth date and draft date are known', () => {
    const draft = { year: 2009, picks: [pick(1, 'a'), pick(2, 'b')] }
    const birthDates = { a: '1988-03-14', b: null }
    const ages = (options) => draftClass(draft, {}, '2009-10', options).picks.map((each) => each.age)
    expect(ages({ birthDates, draftDate: '2009-06-25' })).toEqual([21, undefined])
    expect(ages({ birthDates })).toEqual([undefined, undefined])
  })

  it('rejects an empty class and a repeated player', () => {
    expect(() => draftClass({ year: 2009, picks: [pick(1, null, '')] }, {}, '2009-10')).toThrow('2009 draft: no named picks')
    expect(() => draftClass({ year: 2009, picks: [pick(1, 'a'), pick(2, 'a')] }, {}, '2009-10')).toThrow('2009 draft: pick 2')
  })
})

it('lists every named pick of every committed class', () => {
  const root = join(import.meta.dirname, '..', '..', 'data')
  const classesDir = join(root, 'processed', 'draft-classes')
  const files = readdirSync(classesDir).filter((name) => name.endsWith('.json'))
  expect(files.length).toBeGreaterThanOrEqual(23)
  for (const file of files) {
    const rawFile = join(root, 'raw', 'basketball-reference', 'drafts', file)
    expect(existsSync(rawFile), file).toBe(true)
    const position = ({ round, pick }) => `${round}-${pick}`
    const raw = JSON.parse(readFileSync(rawFile, 'utf8')).picks.filter((each) => each.name)
    const listed = JSON.parse(readFileSync(join(classesDir, file), 'utf8')).picks
    expect(listed.map(position), file).toEqual(raw.map(position))
  }
})
