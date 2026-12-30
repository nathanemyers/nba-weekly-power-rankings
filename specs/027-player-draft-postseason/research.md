# Research: Player Draft and Postseason History

Source pages were sampled on 2026-12-30.

## R1. Postseason stats source

**Decision**: Read the postseason tables on the Basketball-Reference season pages the roster scraper already fetches: `per_game_stats_post` on `NBA_{year}_per_game.html` and `advanced_post` on `NBA_{year}_advanced.html`.

**Rationale**: These tables use the same column names as the regular season tables, so the existing `parseStatsTable` reads them. Future seasons cost no extra requests. The 2003-04, 2015-16, and 2022-23 pages have 189, 215, and 217 player lines for 16 teams each. A season with no postseason yet (2026-27) has no such table, which must be read as "none" and not as an error.

**Alternatives considered**: The separate `/playoffs/NBA_{year}_per_game.html` pages hold the same numbers but use different column names and need extra requests. Per-player pages would need about 2,450 requests.

## R2. Backfilling saved seasons

**Decision**: `scrape:rosters` treats a saved season as incomplete when `playoffs.json` has a finished bracket for it but the postseason tables are missing. It then fetches only the per-game and advanced pages and adds the two postseason tables, leaving the saved regular season and coach data untouched.

**Rationale**: `scrape:playoffs` already re-fetches seasons saved without scores the same way. Leaving saved tables alone guarantees that regular season rows do not change (FR-016). Cost: 23 seasons × 2 pages = 46 requests, about 2.5 minutes at the required spacing.

**Alternatives considered**: `--force` would re-fetch coaches too and could change regular season numbers.

## R3. Checking postseason data

**Decision**: For each season with a finished bracket, the build fails unless the teams with postseason stats are exactly the bracket's teams, and each team's games started add up to five times the games it played in the bracket.

**Rationale**: Five players start every game, so the sum proves every game is counted, including when a season was saved partway through the playoffs. It also proves play-in games are excluded. All 48 team postseasons in the three sampled seasons match exactly.

**Alternatives considered**: Comparing the most games played by any player with the team's total misses cases where no one played every game.

## R4. Postseason lines without a regular season row

**Decision**: When a player has postseason stats for a team but no regular season stint with it that season, show the line on its own, with its own season and team.

**Rationale**: This happens in real data. The samples include Tristan Thompson with the 2022-23 Lakers and John Holland with the 2015-16 Celtics. No sampled player has postseason stats for two teams in one season.

**Alternatives considered**: Dropping these lines would break FR-010.

## R5. Where the back button goes

**Decision**: The season route's loader saves the season name to `sessionStorage`. The player route's loader reads it, checks it is a real season, and falls back to the latest season. Reads and writes are wrapped so blocked storage behaves like empty storage.

**Rationale**: It covers every path the spec names (roster, awards pane, team history, player search, reload) without changing any existing link. It needs no effect or store field. The constitution forbids duplicating the *selected* season in the store. This value is the *previous* chart, which the player page's address does not hold.

**Alternatives considered**:

- Passing the season through router link state: every link and `navigate` call on the way would have to forward it, and missing one breaks the button.
- A Redux field: needs an effect in `ChartView` to write it, and sits close to the duplication the constitution forbids.
- Browser back: goes to the previous player after a search, and can leave the site from a shared link.

## R6. Draft position and team source

**Decision**: Read `https://www.basketball-reference.com/draft/NBA_{year}.html` for 1984 through the latest draft. Each row gives the overall pick, the team, and the same player ID the rosters use. Round comes from the "Round N" heading rows. Position within the round is the row's place under that heading, counted from 1.

**Rationale**:

- 43 requests, about 2 minutes, then one a year.
- The team link's title is the team's name at the time ("Seattle SuperSonics" for 2007), and the team is the one that made the selection ("Atlanta" for Luka Dončić). Both match FR-006.
- 1984 is early enough. The oldest player in the site's data, Kevin Willis, was drafted that year, and the next oldest (Karl Malone, Charles Oakley) in 1985.

**Known quirk**: Overall numbers can skip. In 2002 the first round ends at 28 and the second starts at 30. Counting rows avoids the off-by-one that subtracting overall numbers would cause.

**Wrong names**: The page can print a name a team dropped long before ("Charlotte Bobcats" for 2026). The build replaces a name the team used neither that year nor the year before. Names in a changeover year are kept as printed, since sources differ.

**Alternatives considered**: Player pages (about 2,450 requests). Wikipedia alone has no stable player IDs.

## R7. Undrafted or unknown

**Decision**: A player found in no draft is "undrafted" only if every draft from 1984 through the year their first season in the site's data began has been collected. Otherwise no record is written and the page shows nothing.

**Rationale**: The source lists every pick, so absence is proof only when all the relevant drafts are present. A player drafted more than once uses the latest draft.

## R8. Whose pick it was

**Decision**: Read the original owner from Wikipedia's `{year} NBA draft` articles through the MediaWiki API, which returns all 43 articles in one request. Match to Basketball-Reference by year and overall pick, and use it only when the player's name also matches after removing accents, punctuation, and suffixes. The owner is the first team after "from" in the team cell: "(from Sacramento via Philadelphia)" gives Sacramento.

**Rationale**:

- Basketball-Reference's draft table does not say who first owned a pick. Wikipedia does so in a consistent form in all 43 years, roughly 900 picks in total.
- An owner is left out when the team name is not recognized or the sources disagree on who was picked, as SC-006 requires, and the scraper lists them. This happened for 21 of 904 traded picks: 12 from 1997, whose second round the two sources number differently, and 9 where a player's name is written differently, such as Ron Artest and Metta World Peace.
- Names are expanded to the team's name in that draft year ("New Jersey" in 2003 is the New Jersey Nets; "Charlotte" in 2010 is the Bobcats).
- If the owner is the drafting team, nothing is shown.
- In a trial join of seven drafts (1984, 2002, 2007, 2016, 2018, 2023, 2026), 188 of 191 traded picks matched on both number and name. One miss was a forfeited pick. The other two (Jakob Pöltl, Sviatoslav Mykhailiuk) are written with the `{{sortname}}` template, which the parser must handle, and may be spelled differently in the two sources.

**Limits**: Coverage in 1987, 1992, 1993, and 1995 looks thin (3 to 6 traded picks each), so some traded picks from those years will show no original owner. The page then says nothing, which FR-007 allows.

**Licensing**: Only facts are used, and no article text is stored beyond the team name. The README credits Wikipedia and the raw file records each article's revision.

**Alternatives considered**: RealGM and ProSportsTransactions describe trades in prose, which is harder to parse reliably.

## R9. Coloring small samples

**Decision**: `statRating` and `StatCells` take an option to skip the sample-size check, and only postseason lines use it. The shared color key's description changes to say the gray rule is for regular season lines.

**Rationale**: FR-013 keeps the thresholds and drops only the graying. The key is shared with the roster pane, where the new wording is still true.

## R10. Where the data ships

**Decision**: Postseason stats go in each season file. Draft records go in one file that only the player page loads.

**Rationale**: The player page already loads every season file, so postseason stats need no new loading. A draft record belongs to a player, not a season. If the draft file fails to load or validate, the page still works without a draft line.

**Alternatives considered**: A separate postseason file would keep about 10% off each chart load, but adds a second loader and a join by season.
