// Saves new NBA.com weekly rankings, then refreshes that season's rosters and the app data. Run with `npm run refresh:current`.
import { spawnSync } from 'node:child_process'
import { appendFileSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { findNewWeeks } from './lib/refresh.mjs'
import { scrape } from './nba-power-rankings-scraper/scrape.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'data', 'raw', 'nba')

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

function report(changed, season, weeks) {
  console.log(`refresh: changed=${changed} season=${season || '-'} weeks=${weeks || '-'}`)
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\nseason=${season}\nweeks=${weeks}\n`)
  }
}

const readIndex = () => JSON.parse(readFileSync(join(outDir, 'index.json'), 'utf8'))

const before = readIndex()
const { failed } = await scrape({ years: 10, outDir, delayMs, force: false })
if (failed > 0) throw new Error(`${failed} articles failed`)

const found = findNewWeeks(before, readIndex())
if (found) {
  run('scrape-rosters.mjs', '--season', found.season)
  run('build-rankings.mjs')
  report(true, found.season, found.weeks.join(','))
} else {
  report(false, '', '')
}
