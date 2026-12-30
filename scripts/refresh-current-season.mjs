// Saves new NBA.com weekly rankings, then refreshes that season's rosters, any missing draft and birth dates, and the app data, and records the run's date. Run with `npm run refresh:current`.
import { spawnSync } from 'node:child_process'
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { easternDate, findNewWeeks } from './lib/refresh.mjs'
import { scrape } from './nba-power-rankings-scraper/scrape.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'data', 'raw', 'nba')
const lastUpdatedFile = join(root, 'data', 'processed', 'last-updated.json')

const delayFlag = process.argv.indexOf('--delay-ms')
const delayMs = delayFlag === -1 ? 400 : Number(process.argv[delayFlag + 1])
if (!Number.isFinite(delayMs) || delayMs < 0) throw new Error('--delay-ms needs a number of milliseconds')

function run(script, ...args) {
  const { status, error } = spawnSync(process.execPath, [join(root, 'scripts', script), ...args], {
    cwd: root,
    stdio: 'inherit',
  })
  if (error) throw error
  if (status !== 0) throw new Error(`${script} failed`)
}

function readSavedDate() {
  try {
    return JSON.parse(readFileSync(lastUpdatedFile, 'utf8')).date
  } catch {
    return undefined
  }
}

function report(changed, season, weeks, date) {
  console.log(`refresh: changed=${changed} season=${season || '-'} weeks=${weeks || '-'} date=${date}`)
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\nseason=${season}\nweeks=${weeks}\ndate=${date}\n`)
  }
}

const readIndex = () => JSON.parse(readFileSync(join(outDir, 'index.json'), 'utf8'))

const before = readIndex()
const { failed } = await scrape({ years: 10, outDir, delayMs, force: false })
if (failed > 0) throw new Error(`${failed} articles failed`)

const found = findNewWeeks(before, readIndex())
if (found) {
  run('scrape-rosters.mjs', '--season', found.season)
  run('scrape-drafts.mjs')
  run('scrape-birthdates.mjs')
  run('build-rankings.mjs')
}

const date = easternDate(new Date())
const dateChanged = readSavedDate() !== date
if (dateChanged) writeFileSync(lastUpdatedFile, JSON.stringify({ date }, null, 2) + '\n')
report(Boolean(found) || dateChanged, found?.season ?? '', found?.weeks.join(',') ?? '', date)
