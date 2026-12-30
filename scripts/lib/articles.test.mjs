import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { loadSeasonEntries } from './articles.mjs'

let dir

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'articles-'))
})

afterEach(() => {
  rmSync(dir, { recursive: true, force: true })
})

function save(rows) {
  const index = rows.map((row, i) => ({
    title: 'Power Rankings',
    hasStructuredRankings: true,
    file: `${i}.json`,
    ...row,
  }))
  writeFileSync(join(dir, 'index.json'), JSON.stringify(index))
  const rankings = [{ rank: 1, teamId: 1610612738, teamName: 'Celtics', summaryText: 'x' }]
  index.forEach((row) => writeFileSync(join(dir, row.file), JSON.stringify({ rankings })))
}

describe('loadSeasonEntries', () => {
  it('leaves out a season with no structured numbered week', () => {
    save([
      { season: '2025-26', week: 1 },
      { season: '2026-27', week: 1, hasStructuredRankings: false },
      { season: '2026-27', week: null },
    ])
    expect(Object.keys(loadSeasonEntries(dir))).toEqual(['2025-26'])
  })

  it('skips unstructured and unnumbered articles within a season', () => {
    save([
      { season: '2026-27', week: 1 },
      { season: '2026-27', week: 2, hasStructuredRankings: false },
      { season: '2026-27', week: null },
    ])
    expect(loadSeasonEntries(dir)['2026-27']).toMatchObject({
      maxWeek: 1,
      weekCount: 1,
      teams: { bos: [{ week: 1, rank: 1 }] },
    })
  })
})
