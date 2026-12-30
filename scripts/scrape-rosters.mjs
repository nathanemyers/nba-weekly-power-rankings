// Scrapes regular-season and postseason player per-game and advanced stats and head coaches from Basketball-Reference into data/raw/basketball-reference/rosters/{season}.json.
// Run with `npm run scrape:rosters` (saved seasons that have since finished their playoffs get only their missing postseason stats; add `-- --force` to re-fetch every season, or `-- --season 2025-26` to re-fetch one). Requests are spaced 3 seconds apart to match the site's Crawl-delay.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fetchTextWithRetry, sleep } from './lib/http.mjs'
import { parseCoachesTable, parsePostseasonTables, parseStatsTable } from './lib/rosters.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'data', 'raw', 'basketball-reference', 'rosters')
mkdirSync(outDir, { recursive: true })
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const playoffs = readJson(join(outDir, '..', 'playoffs.json'))

// Basketball-Reference names a season by the year it ends: 2018-19 is /leagues/NBA_2019_per_game.html
const FIRST_END_YEAR = 2004
// A season starts in the fall, so from August on the newest season ends next year
const today = new Date()
const LAST_END_YEAR = today.getUTCFullYear() + (today.getUTCMonth() >= 7 ? 1 : 0)
const CRAWL_DELAY_MS = 3000

const force = process.argv.includes('--force')
const onlySeason = process.argv.includes('--season') ? process.argv[process.argv.indexOf('--season') + 1] : undefined

let requests = 0
async function fetchPage(url) {
  if (requests > 0) await sleep(CRAWL_DELAY_MS)
  requests++
  console.log(`Fetching ${url}`)
  return fetchTextWithRetry(url, { baseDelayMs: CRAWL_DELAY_MS })
}

let fetched = 0
for (let endYear = FIRST_END_YEAR; endYear <= LAST_END_YEAR; endYear++) {
  const season = `${endYear - 1}-${String(endYear).slice(2)}`
  if (onlySeason && season !== onlySeason) continue
  const file = join(outDir, `${season}.json`)
  const saved = !force && !onlySeason && existsSync(file) ? readJson(file) : undefined
  if (saved && (saved.perGamePost || !playoffs[season])) continue

  const base = `https://www.basketball-reference.com/leagues/NBA_${endYear}`
  const source = { perGame: `${base}_per_game.html`, advanced: `${base}_advanced.html`, coaches: `${base}_coaches.html` }
  const perGameHtml = await fetchPage(source.perGame)
  const advancedHtml = await fetchPage(source.advanced)
  const postseason = parsePostseasonTables(perGameHtml, advancedHtml)
  const data = saved ?? {
    season,
    source,
    perGame: parseStatsTable(perGameHtml, 'per_game_stats'),
    advanced: parseStatsTable(advancedHtml, 'advanced'),
    coaches: parseCoachesTable(await fetchPage(source.coaches)),
  }
  if (saved && !postseason.perGamePost) throw new Error(`${season}: no postseason tables for a finished season`)
  writeFileSync(file, JSON.stringify({ ...data, ...postseason }, null, 2) + '\n')
  console.log(`${season}: ${data.perGame.length} per-game rows, ${data.advanced.length} advanced rows, ${data.coaches.length} coaches, ${postseason.perGamePost?.length ?? 0} postseason rows -> ${file}`)
  fetched++
}
if (onlySeason && fetched === 0) throw new Error(`Unknown season "${onlySeason}"`)
console.log(`Fetched ${fetched} seasons in ${requests} requests`)
