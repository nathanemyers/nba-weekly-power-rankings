// Scrapes every NBA draft since 1984 from Basketball-Reference, and who first owned each traded pick from Wikipedia, into data/raw/.
// Run with `npm run scrape:drafts` (add `-- --year 2026` to re-fetch one draft). Requests to Basketball-Reference are spaced 3 seconds apart to match the site's Crawl-delay.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FIRST_DRAFT_YEAR, matchOrigins, parseDraftPage, parsePickOrigins } from './lib/drafts.mjs'
import { fetchJsonWithRetry, fetchTextWithRetry, sleep } from './lib/http.mjs'

const rawDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'raw')
const rostersDir = join(rawDir, 'basketball-reference', 'rosters')
const draftsDir = join(rawDir, 'basketball-reference', 'drafts')
const originsFile = join(rawDir, 'wikipedia', 'draft-pick-origins.json')
mkdirSync(draftsDir, { recursive: true })
mkdirSync(dirname(originsFile), { recursive: true })

const CRAWL_DELAY_MS = 3000
// The API returns at most this many articles per request
const MAX_ARTICLES = 50

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const writeJson = (file, data) => writeFileSync(file, JSON.stringify(data, null, 2) + '\n')
const draftFile = (year) => join(draftsDir, `${year}.json`)

// The newest saved season's rookies were drafted the summer it began
const lastYear = Number(readdirSync(rostersDir).sort().at(-1).slice(0, 4))
const allYears = Array.from({ length: lastYear - FIRST_DRAFT_YEAR + 1 }, (_, i) => FIRST_DRAFT_YEAR + i)
const onlyYear = process.argv.includes('--year') ? Number(process.argv[process.argv.indexOf('--year') + 1]) : undefined
if (onlyYear !== undefined && !allYears.includes(onlyYear)) {
  throw new Error(`--year needs a draft from ${FIRST_DRAFT_YEAR} to ${lastYear}`)
}

const origins = existsSync(originsFile) ? readJson(originsFile) : {}
const draftYears = onlyYear ? [onlyYear] : allYears.filter((year) => !existsSync(draftFile(year)))
const originYears = onlyYear ? [onlyYear] : allYears.filter((year) => !origins[year])

for (const [i, year] of draftYears.entries()) {
  if (i > 0) await sleep(CRAWL_DELAY_MS)
  const source = `https://www.basketball-reference.com/draft/NBA_${year}.html`
  const picks = parseDraftPage(await fetchTextWithRetry(source, { baseDelayMs: CRAWL_DELAY_MS }), year)
  writeJson(draftFile(year), { year, source, picks })
  console.log(`${year}: ${picks.length} picks -> ${draftFile(year)}`)
}

for (let start = 0; start < originYears.length; start += MAX_ARTICLES) {
  const years = originYears.slice(start, start + MAX_ARTICLES)
  const params = new URLSearchParams({
    action: 'query', prop: 'revisions', rvprop: 'content|ids', rvslots: 'main', redirects: '1', format: 'json', formatversion: '2',
    titles: years.map((year) => `${year} NBA draft`).join('|'),
  })
  const response = await fetchJsonWithRetry(`https://en.wikipedia.org/w/api.php?${params}`)
  for (const year of years) {
    const revision = response.query?.pages.find((page) => page.title === `${year} NBA draft`)?.revisions?.[0]
    if (!revision) throw new Error(`${year}: no Wikipedia draft article in the response`)
    origins[year] = { revision: revision.revid, picks: parsePickOrigins(revision.slots.main.content) }
  }
  writeJson(originsFile, origins)
}

for (const year of allYears.filter((year) => draftYears.includes(year) || originYears.includes(year))) {
  for (const line of matchOrigins(readJson(draftFile(year)), origins[year].picks).skipped) console.log(`Owner left out: ${line}`)
}
console.log(`Fetched ${draftYears.length} drafts and pick origins for ${originYears.length} years`)
