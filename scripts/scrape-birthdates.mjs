// Saves the birth date of every player drafted since 2004 from Basketball-Reference into data/raw/, skipping saved players.
// Run with `npm run scrape:birthdates`. Requests are spaced 3 seconds apart to match the site's Crawl-delay.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parsePlayerIndex, parsePlayerPage } from './lib/birthdates.mjs'
import { fetchTextWithRetry, sleep } from './lib/http.mjs'

const rawDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'raw', 'basketball-reference')
const draftsDir = join(rawDir, 'drafts')
const rostersDir = join(rawDir, 'rosters')
const outFile = join(rawDir, 'birthdates.json')

const CRAWL_DELAY_MS = 3000
const FIRST_CLASS_YEAR = 2004
const SITE = 'https://www.basketball-reference.com/players'

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const birthDates = existsSync(outFile) ? readJson(outFile) : {}
const save = () =>
  writeFileSync(outFile, JSON.stringify(Object.fromEntries(Object.entries(birthDates).sort()), null, 2) + '\n')

const missing = readdirSync(draftsDir)
  .map((name) => readJson(join(draftsDir, name)))
  .filter((draft) => draft.year >= FIRST_CLASS_YEAR)
  .flatMap((draft) => draft.picks.map((pick) => pick.playerId))
  .filter((id) => id && !Object.hasOwn(birthDates, id))

let requests = 0
async function fetchPage(url) {
  if (requests++ > 0) await sleep(CRAWL_DELAY_MS)
  return fetchTextWithRetry(url, { baseDelayMs: CRAWL_DELAY_MS })
}

// The index lists only players who have played, so the rest need their own pages
const rostersText = missing.length ? readdirSync(rostersDir).map((name) => readFileSync(join(rostersDir, name), 'utf8')).join('') : ''
const played = missing.filter((id) => rostersText.includes(`"${id}"`))
const letters = played.map((id) => id[0]).filter((letter, i, all) => all.indexOf(letter) === i).sort()
for (const letter of letters) {
  const index = parsePlayerIndex(await fetchPage(`${SITE}/${letter}/`))
  if (!Object.keys(index).length) throw new Error(`No birth dates found in the player index for "${letter}"`)
  for (const id of missing) if (index[id]) birthDates[id] = index[id]
  save()
  console.log(`${letter}: ${Object.keys(index).length} players`)
}

for (const id of missing.filter((id) => !birthDates[id])) {
  try {
    // Saved as null when the source has none, so it is not asked for again
    birthDates[id] = parsePlayerPage(await fetchPage(`${SITE}/${id[0]}/${id}.html`))
  } catch (error) {
    if (!/HTTP 404/.test(String(error))) throw error
    birthDates[id] = null
  }
  save()
  if (!birthDates[id]) console.log(`${id}: no birth date`)
}
console.log(`Saved ${missing.length} birth dates with ${requests} requests -> ${outFile}`)
