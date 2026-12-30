# Research: Season Draft Tab

## R1. Where career summaries are computed

**Decision**: At build time, in `build:rankings`, as one file per class.

**Rationale**: A career spans every season file, about 9 MB before compression. Loading them all to open one tab would be slow, while a class file is under 100 KB. The build already has every season in memory.

**Alternatives considered**:
- Compute in the browser with `loadAllSeasons()`, as the player page does. Rejected for download size.
- One file for all classes. Rejected because each season needs only one.
- Add the class to its season file. Rejected because every visitor would download it.

## R2. Loading a class

**Decision**: `loadDraftClass(year)` caches one promise per year, and `DraftPane` reads it with `use()` inside `Suspense`. A failed load or invalid file resolves to `undefined`, stays cached until the page is reloaded, and shows a short message.

**Rationale**: Radix only mounts the active tab's content, so the download starts when the tab opens. Keeping failures cached matters: clearing them would hand `use()` a new promise on every render and loop forever. No route loader is used because the tab is not part of the URL.

**Alternatives considered**: Load in the season route loader. Rejected because every visit would pay for it.

## R3. Knowing whether the tab is available

**Decision**: The build generates `draft-classes/index.ts` with a loader per year. The tab is available when the season is completed and a loader exists for the year the season ended.

**Rationale**: It is known immediately, without a download, and needs no change to season files or the season index.

**Consequence**: `refresh:current` collects a draft only when the next season's rankings first appear. To show a class sooner after a draft, run `scrape:drafts -- --year <year>` and `build:rankings`. The season must also have its playoff results saved.

## R4. Which picks are listed

**Decision**: List raw picks that have a player name. Leave out nameless picks: two in 2024 and one in 2025, all forfeited. Keep each pick's saved round, position, and team, with the team named by the existing `draftingTeam` function.

**Rationale**: `drafts.json` covers only players who reached a roster, so it can't supply the full list. Reusing `draftingTeam` keeps names the same as on the player page.

## R5. Retired, active, or never played

**Decision**:
- *Never played*: no regular season or postseason appearance.
- *Retired*: last appearance was before the most recent season with a finished playoff bracket. The year is the one that season ended in.
- *Active*: everyone else.

A postseason appearance counts. Ty Lawson's last regular season was 2016-17, but he played for Washington in the 2018 playoffs, so he shows Washington and 2018.

**Alternatives considered**: Collect retirement announcements. Rejected because no source already used by the site has them, and many players never announce one.

## R6. One PER per season

**Decision**: For a player with several teams in a season, average PER weighted by total minutes (`g × mpg`), and sum games and minutes to get combined games and minutes per game. Stints without a PER are left out of the average. If none has one, the season has no value.

**Rationale**: PER is a per-minute rate, so minutes are the right weight. 3 of 7,980 stints in scope have no PER.

## R7. Graph scale and drawing

**Decision**:
- Vertical scale fixed at 0 to 30, with values outside it drawn at the edge.
- Horizontal scale from the class's first season to the latest season on the site.
- Color bands at the existing PER breakpoints (11, 17, 20), using the `stat-*` colors.
- Seasons that fail the existing `isRatable` rule, and the line segments touching them, are drawn in a muted color.
- A season with no neighbor is drawn as a dot, using a zero-length segment with round caps.

**Rationale**: Among seasons with enough playing time, PER ranges from -0.5 to 36, and 99% fall between 4.4 and 29.3. A wider scale would flatten normal careers. The same breakpoints color PER everywhere else on the site.

**Alternatives considered**:
- Scale each graph to its player. Rejected because rows could not be compared.
- Leave out small samples. Rejected because many fringe careers would look empty.
- The three `rank-*` colors. Rejected because the site rates PER in four levels.

## R8. Sharing the minimap's drawing

**Decision**: Move the clipped color band drawing from `TrendMinimap` into `BandedLine`, used by both graphs.

**Rationale**: It works around a Safari gradient bug and should exist once. The existing `TrendMinimap` tests protect the change.

## R9. Titles

**Decision**: Show the winning team's logo once per championship. A title counts only with a postseason appearance for that team, as on the player page. Lost Finals and season awards were built first, then removed as clutter.

## R10. Layout

**Decision**: One table per round, with fixed column widths so rounds line up. On phones the table scrolls inside its card and the Player column stays put, like the player history table.

**Alternatives considered**: Stacked rows without columns. Built first, then replaced because columns are easier to scan.

## R11. Age when drafted

**Decision**: Save birth dates with a new `scrape:birthdates` command, and work out ages from the draft dates in `scripts/storylines/draft-dates.json`. Players who have played come from Basketball-Reference's player index, one page per letter. The rest need their own pages.

**Rationale**: Rosters hold only the age during a season, which can differ by a year from the age on draft night. Birth dates give the exact age, including for the 2020 draft, held in November.

**Upkeep**: The weekly refresh runs the command after collecting a new draft. A new draft's date must be added to `draft-dates.json`, or its ages are left out and the build says so.
