// Parses Basketball-Reference draft pages and Wikipedia draft articles, and turns them into one draft record per player.
import { decodeEntities, tableRows } from './rosters.mjs'

export const FIRST_DRAFT_YEAR = 1984

// Each franchise's app slug, its names by the first draft it used them in, and the short forms Wikipedia uses for it
const FRANCHISES = [
  { id: 'atl', short: ['Atlanta'], names: { 1984: 'Atlanta Hawks' } },
  { id: 'bos', short: ['Boston'], names: { 1984: 'Boston Celtics' } },
  { id: 'bkn', short: ['Brooklyn', 'New Jersey'], names: { 1984: 'New Jersey Nets', 2012: 'Brooklyn Nets' } },
  { id: 'cha', short: ['Charlotte'], names: { 1988: 'Charlotte Hornets', 2004: 'Charlotte Bobcats', 2014: 'Charlotte Hornets' } },
  { id: 'chi', short: ['Chicago'], names: { 1984: 'Chicago Bulls' } },
  { id: 'cle', short: ['Cleveland'], names: { 1984: 'Cleveland Cavaliers' } },
  { id: 'dal', short: ['Dallas'], names: { 1984: 'Dallas Mavericks' } },
  { id: 'den', short: ['Denver'], names: { 1984: 'Denver Nuggets' } },
  { id: 'det', short: ['Detroit'], names: { 1984: 'Detroit Pistons' } },
  { id: 'gsw', short: ['Golden State'], names: { 1984: 'Golden State Warriors' } },
  { id: 'hou', short: ['Houston'], names: { 1984: 'Houston Rockets' } },
  { id: 'ind', short: ['Indiana'], names: { 1984: 'Indiana Pacers' } },
  { id: 'lac', short: ['L.A. Clippers', 'LA Clippers', 'San Diego'], names: { 1984: 'Los Angeles Clippers' } },
  { id: 'lal', short: ['L.A. Lakers', 'LA Lakers'], names: { 1984: 'Los Angeles Lakers' } },
  { id: 'mem', short: ['Memphis', 'Vancouver'], names: { 1995: 'Vancouver Grizzlies', 2001: 'Memphis Grizzlies' } },
  { id: 'mia', short: ['Miami'], names: { 1988: 'Miami Heat' } },
  { id: 'mil', short: ['Milwaukee'], names: { 1984: 'Milwaukee Bucks' } },
  { id: 'min', short: ['Minnesota'], names: { 1989: 'Minnesota Timberwolves' } },
  { id: 'nop', short: ['New Orleans'], names: { 2002: 'New Orleans Hornets', 2013: 'New Orleans Pelicans' }, also: ['New Orleans/Oklahoma City Hornets'] },
  { id: 'nyk', short: ['New York'], names: { 1984: 'New York Knicks' } },
  { id: 'okc', short: ['Oklahoma City', 'Seattle'], names: { 1984: 'Seattle SuperSonics', 2009: 'Oklahoma City Thunder' } },
  { id: 'orl', short: ['Orlando'], names: { 1989: 'Orlando Magic' } },
  { id: 'phi', short: ['Philadelphia'], names: { 1984: 'Philadelphia 76ers' } },
  { id: 'phx', short: ['Phoenix'], names: { 1984: 'Phoenix Suns' } },
  { id: 'por', short: ['Portland'], names: { 1984: 'Portland Trail Blazers' } },
  { id: 'sac', short: ['Sacramento', 'Kansas City'], names: { 1984: 'Kansas City Kings', 1985: 'Sacramento Kings' } },
  { id: 'sas', short: ['San Antonio'], names: { 1984: 'San Antonio Spurs' } },
  { id: 'tor', short: ['Toronto'], names: { 1995: 'Toronto Raptors' } },
  { id: 'uta', short: ['Utah'], names: { 1984: 'Utah Jazz' } },
  { id: 'was', short: ['Washington'], names: { 1984: 'Washington Bullets', 1997: 'Washington Wizards' } },
]

function franchiseFor(text) {
  const name = text.replace(/^the /i, '')
  return FRANCHISES.find(({ short, names, also = [] }) => [...short, ...also, ...Object.values(names)].includes(name))
}

function franchiseName(franchise, year) {
  const since = Object.keys(franchise.names).map(Number).filter((first) => first <= year).at(-1)
  return franchise.names[since]
}

// Basketball-Reference sometimes prints a name the team gave up years before, such as the 2026 "Charlotte Bobcats"
export function draftingTeam(name, year) {
  const franchise = franchiseFor(name)
  if (!franchise) throw new Error(`${year} draft: unknown team "${name}"`)
  const current = [year - 1, year].map((each) => franchiseName(franchise, each))
  const printed = current.includes(name) || franchise.also?.includes(name)
  return { team: printed ? name : franchiseName(franchise, year), teamId: franchise.id }
}

const text = (html) => decodeEntities(html.replace(/<[^>]*>/g, '')).trim()

/** Reads every pick on a Basketball-Reference draft page, in order, with its round and its position within that round. */
export function parseDraftPage(html, year) {
  const picks = []
  let round
  for (const row of tableRows(html, 'stats')) {
    round = Number(row.match(/>\s*Round (\d+)\s*</)?.[1] ?? round)
    const cell = (stat) => row.match(new RegExp(`<td[^>]*data-stat="${stat}"[^>]*>([\\s\\S]*?)</td>`))?.[1] ?? ''
    const overall = Number(text(cell('pick_overall')))
    if (!overall) continue
    if (!round) throw new Error(`${year} draft: pick ${overall} comes before any round heading`)
    const team = cell('team_id').match(/title="([^"]+)"/)?.[1]
    if (!team) throw new Error(`${year} draft: no team for pick ${overall}`)
    picks.push({
      round,
      // Counted, because overall numbers can skip between rounds
      pick: picks.filter((other) => other.round === round).length + 1,
      overall,
      team: decodeEntities(team),
      playerId: cell('player').match(/\/players\/\w\/(\w+)\.html/)?.[1] ?? null,
      name: text(cell('player')),
    })
  }
  if (picks.length === 0) throw new Error(`${year} draft: no picks found`)
  return picks
}

function templateText(inner) {
  const [name, ...args] = inner.split('|')
  if (/^\s*sortname\s*$/i.test(name)) return `${args[0]} ${args[1]}`
  return /^\s*(small|smaller|nowrap|nobr|nobold)\s*$/i.test(name) ? args.join('|') : ''
}

function plainWikitext(wikitext) {
  let plain = wikitext
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/gi, '')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
  // Templates nest, so unwrap them from the inside out
  for (let before; before !== plain; ) {
    before = plain
    plain = plain.replace(/\{\{([^{}]*)\}\}/g, (_, inner) => templateText(inner))
  }
  return plain.replace(/<[^>]*>/g, ' ').replace(/'{2,}/g, '')
}

/** Reads the picks a Wikipedia draft article says came from another team, with that team's name as written. */
export function parsePickOrigins(wikitext) {
  const picks = []
  for (const [table] of wikitext.matchAll(/\n\{\|[\s\S]*?\n\|\}/g)) {
    if (!/\n!.*(Pick|Pk)/.test(table)) continue
    for (const row of plainWikitext(table).split(/\n\|-+/).slice(1)) {
      const from = row.match(/\(\s*from\s+([^)]*)/)?.[1].split(/\s+(?:via|traded|to|rights)\b|[,;]/)[0].trim()
      if (!from || /forfeit/i.test(row)) continue
      const cells = row
        .split(/\n[|!]|\|\|/)
        .slice(1)
        .map((cell) => cell.replace(/^[^|]*=[^|]*\|/, '').trim())
      const firstText = cells.findIndex((cell) => !/^\d+$/.test(cell))
      if (firstText < 1) continue
      picks.push({ overall: Number(cells[firstText - 1]), name: cells[firstText].replace(/[*^~†‡#+\s]+$/, ''), from })
    }
  }
  return picks
}

const comparable = (name) =>
  name
    .normalize('NFD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\b(jr|sr|ii|iii|iv)\b/g, '')
    .replace(/[^a-z]/g, '')

/** Finds who first owned each traded pick of one draft, keyed by overall pick, and lists the ones it could not confirm. */
export function matchOrigins(draft, origins = []) {
  const owners = {}
  const skipped = []
  for (const { overall, name, from } of origins) {
    const pick = draft.picks.find((other) => other.overall === overall)
    const owner = franchiseFor(from)
    if (!pick || comparable(pick.name) !== comparable(name)) {
      skipped.push(`${draft.year} pick ${overall}: "${name}" on Wikipedia, "${pick?.name ?? 'no pick'}" on Basketball-Reference`)
    } else if (!owner || !franchiseName(owner, draft.year)) {
      skipped.push(`${draft.year} pick ${overall}: unknown team "${from}"`)
    } else if (owner !== franchiseFor(pick.team)) owners[overall] = franchiseName(owner, draft.year)
  }
  return { owners, skipped }
}

/** Builds each player's draft record from the collected drafts, given the year their first season began. */
export function draftRecords(drafts, origins, firstYears) {
  const drafted = {}
  for (const draft of drafts.toSorted((a, b) => a.year - b.year)) {
    const { owners } = matchOrigins(draft, origins[draft.year]?.picks)
    for (const { playerId, round, pick, overall, team } of draft.picks) {
      if (!playerId) continue
      const from = owners[overall]
      drafted[playerId] = { year: draft.year, round, pick, ...draftingTeam(team, draft.year), ...(from && { from }) }
    }
  }

  // A player is only known to be undrafted if every draft they could have been in was collected
  let collectedThrough = FIRST_DRAFT_YEAR - 1
  while (drafts.some((draft) => draft.year === collectedThrough + 1)) collectedThrough++

  const records = {}
  for (const id of Object.keys(firstYears).sort()) {
    if (drafted[id]) records[id] = drafted[id]
    else if (firstYears[id] <= collectedThrough) records[id] = { undrafted: true }
  }
  return records
}
