---

description: "Task list for Player Draft and Postseason History"
---

# Tasks: Player Draft and Postseason History

**Input**: Design documents from `specs/027-player-draft-postseason/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Included where the plan lists test files. Use Vitest (`npm test`).

**Organization**: Tasks are grouped by user story. US1 adds postseason lines, US2 the back button, and US3 the draft line. No story needs another.

**Rules for every task** (from AGENTS.md):

- Never run `npm run build:summaries` or `scripts/build-summaries.mjs`.
- Comments are one sentence at most.
- No `Map`/`Set` or `useMemo`. This feature needs no `useEffect` or `useRef`.
- Tailwind classes only, never built from variables, with no colors outside `src/index.css`.
- Clickable elements use `cursor-pointer`. Do not edit files in `src/components/ui/`.
- Application code imports only from `data/processed/` (the `data/*` alias), never from `data/raw/`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on unfinished tasks)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup

- [X] T001 Fetch `origin`, then create and switch to branch `027-player-draft-postseason` from `origin/master`, keeping the uncommitted `specs/027-player-draft-postseason/` files. The working tree also holds unrelated edits to 19 other `specs/*/spec.md` files: leave them alone and never stage them with this feature.

---

## Phase 2: Foundational (Blocking Prerequisites)

None. Each story brings its own data and can start after T001.

---

## Phase 3: User Story 1 - Compare postseason and regular season numbers (Priority: P1) 🎯 MVP

**Goal**: An indented "Playoffs" line with games, minutes per game, and the other averages shows under each season the player appeared in the postseason, always color coded.

**Independent Test**: Open Stephen Curry's history. 2015-16 has a "Playoffs" line with 18 games, 34.1 minutes, and 25.1 points. 2019-20 has none.

### Data collection and build

- [X] T002 [US1] In `scripts/lib/rosters.mjs`, add `parsePostseasonTables(perGameHtml, advancedHtml)`. It reads tables `per_game_stats_post` and `advanced_post` with `parseStatsTable` and returns `{ perGamePost, advancedPost }`. Return `{}` when both tables are absent, and throw when only one is found ("Both are present or both are absent"). Match the exact `id="…"`, since the advanced page also has `advanced_post_link` and `advanced_post_sh`.
- [X] T003 [US1] In `scripts/lib/rosters.mjs`, add `teamPostseasonStats(raw, season, bracket)`, returning team slug → entries sorted like `teamRosters`. Return `{}` when the raw season has no postseason tables and no bracket. Reuse `PER_GAME_FIELDS` and share the per-row mapping with `teamRosters` instead of copying it. Entries have `id`, `name`, `pos`, `age`, `g`, `gs`, `mpg`, `pts`, `trb`, `ast`, `stl`, `blk`, `tov`, and `per`, with "no `joinedFrom`, `leftFor`, or `awards`". Throw, naming the season, team, and numbers, unless each data-model.md check holds:
  - "`g` ≥ 1, and `gs` is between 0 and `g`"
  - "a player appears once per season"
  - "for a season with a finished bracket, the teams match the bracket exactly"
  - "for each of those teams, the sum of `gs` is 5 × its bracket games" (a team's bracket games are the sum of `winnerWins + loserWins` over its series)
  - a season with a bracket has postseason tables
- [X] T004 [US1] In `scripts/lib/rosters.test.mjs`, cover T002 and T003: both tables, neither, and only one; correct mapping; each failing check; and a season with no bracket.
- [X] T005 [US1] In `scripts/scrape-rosters.mjs`, save the postseason tables with each fetched season. Also backfill: when a saved season has an entry in `data/raw/basketball-reference/playoffs.json` but no `perGamePost`, fetch only its per-game and advanced pages and add the two tables, changing nothing else in the file (contracts/data-commands.md). Keep the 3-second spacing and update the header comment, in one sentence per comment.
- [X] T006 [US1] In `scripts/build-rankings.mjs`, call `teamPostseasonStats(rosterRaw, season, bracket)` and add the result to the output as `playoffStats` when it is not empty.
- [X] T007 [US1] Run `npm run scrape:rosters` (46 requests, about 2.5 minutes), then `npm run build:rankings`. Confirm in the diff that raw files gained only `perGamePost` and `advancedPost`, that season files gained only `playoffStats`, and that a second scrape makes no requests.

### App

- [X] T008 [P] [US1] In `src/schemas/season.ts`, add `PostseasonEntrySchema` as `RosterEntrySchema` without `joinedFrom`, `leftFor`, and `awards`, and export its type. Add optional `playoffStats` to `SeasonDataSchema`: a partial record of team → list of entries. Re-export the type from `src/types/nba.ts` and add `postseason?: PostseasonEntry[]` to `TeamRankings`.
- [X] T009 [US1] In `src/data/seasonData.ts`, set each team's `postseason` from `data.playoffStats` in `parseSeason`.
- [X] T010 [US1] In `src/data/playerHistory.ts`, make `PlayerStint.player` optional and add `postseason?: PostseasonEntry`. In `getPlayerHistory`, attach a team's postseason entry to the player's stint with that team. If there is no such stint, add one with only `postseason`, placed first within its season ("A stint with only a postseason line comes first within its season"). Regular stints keep their current order. Return `[]` for a player with no regular season stint in any season, since such a player has no summary or page.
- [X] T011 [P] [US1] In `src/components/PlayerStats/statRating.ts`, let `statRating` accept the fields both entry types share, and add an option to skip the `isRatable` check. A null value still returns `undefined`. In `src/components/PlayerStats/statColumns.tsx`, give `StatCells` a matching prop: when set, no cell is marked `unrated` or muted. Defaults leave the roster pane and `TopPlayerBadges` unchanged.
- [X] T012 [P] [US1] In `src/components/PlayerStats/RatingKey.tsx`, change the last sentence of the description to say that regular season lines under 10 games or 10 minutes per game are gray and not rated, still using the two constants. Update any test that checks the old text.
- [X] T013 [US1] In `src/components/PlayerStats/PlayerHistoryTable.tsx`, render the regular season row when `stint.player` exists, then a postseason row when `stint.postseason` exists, following "Postseason line" in contracts/player-history-page.md:
  - The Season cell shows "Playoffs", indented. The Team cell is empty apart from the team's name for screen readers.
  - A line on its own shows its season with "Playoffs" indented below it, plus the team's logo and name.
  - The Playoffs and Awards cells are empty, and `StatCells` skips the sample-size check.
  - `aria-label` is "{team} {season} playoffs". Click, Enter, hover, focus, and pointer match regular rows.
  - Both sticky columns stay in place. Widen the Season column and the Team column's left offset together if "Playoffs" does not fit.
- [X] T014 [US1] In `src/views/PlayerHistoryView.tsx`, take the player's name from the first stint's `player` or `postseason`, now that `player` is optional.

### Tests

- [X] T015 [P] [US1] In `src/components/PlayerStats/statRating.test.ts`, check that skipping the sample-size check rates a 4-game, 5-minute line, that a null value stays unrated, and that the default still leaves small samples unrated.
- [X] T016 [US1] In `src/test/fixtures.ts` and `src/test/mockSeasons.ts`, add `playoffStats` to the `long` season: Paul Pierce with Boston in a 5-game line, and one player with a postseason line for a team he has no regular season stint with. Then in `src/data/playerHistory.test.ts`, cover attaching to the right stint for a traded player, a line on its own and its order, no postseason, and a player with postseason lines only.
- [X] T017 [US1] In `src/views/PlayerHistoryView.test.tsx`, check that the "Playoffs" row follows its season with games and minutes, is rated despite 5 games, has no medal or awards, and is absent for a season without postseason stats. Check that click and Enter open the season with only that team selected. Update existing tests that count rows.
- [X] T018 [P] [US1] In `src/data/realData.test.ts`, check that every season with a champion has postseason stats for exactly the teams that have a `playoff` result.

**Checkpoint**: Postseason lines work and can ship alone.

---

## Phase 4: User Story 2 - Return to the main chart (Priority: P1)

**Goal**: A "Back to chart" button at the upper left opens the last season chart viewed, with selected teams unchanged.

**Independent Test**: From the 2015-16 chart, open a player, search for another, and press the button. The 2015-16 chart opens with the same team selected.

- [X] T019 [P] [US2] Create `src/data/lastChartSeason.ts` with functions to save and read the season under the `sessionStorage` key `lastChartSeason`. Reading validates with Zod and `isSeasonName`, and returns `latestSeason` for "a missing, invalid, or unreadable value". Wrap both in `try`/`catch` so blocked storage behaves like empty storage.
- [X] T020 [P] [US2] Create `src/components/PlayerStats/BackToChartButton.tsx`, taking the season (or `undefined`). Render the shadcn `Button` with `asChild` and `variant="outline"` around a React Router `Link` to `/{season}`, or `/` when undefined, with a `lucide-react` `ArrowLeft` icon hidden from screen readers and the text "Back to chart". It must not change selected teams.
- [X] T021 [US2] In `src/routes.tsx`, save the season in `seasonLoader` once it is known to be valid, and return `chartSeason` from `playerHistoryLoader`.
- [X] T022 [US2] In `src/views/PlayerHistoryView.tsx`, put the button on the left of the search row, outside `Suspense` so it shows while data loads. The search stays on the right and wraps below the button on narrow screens.
- [X] T023 [P] [US2] Create `src/data/lastChartSeason.test.ts`: saved season, nothing saved, unknown season, and storage that throws on read and on write.
- [X] T024 [US2] In `src/views/PlayerHistoryView.test.tsx`, clear `sessionStorage` between tests and check the button's destination after coming from a season's roster with the pinned team kept, after searching for another player, and when opened directly (latest season).

**Checkpoint**: The button works with or without the other stories.

---

## Phase 5: User Story 3 - See how a player entered the league (Priority: P2)

**Goal**: A line under the player's name gives draft year, pick, round, drafting team, and original pick owner when known, or "Undrafted".

**Independent Test**: Stephen Curry shows "2009 draft: 7th pick, first round, by the Golden State Warriors". Udonis Haslem shows "Undrafted".

### Data collection and build

- [X] T025 [US3] Create `scripts/lib/drafts.mjs` with `parseDraftPage(html, year)`, returning the picks described in data-model.md from table `stats`. Take the round from "Round N" heading rows, `pick` as "position within the round, counted from 1" by counting rows (not from overall numbers, which skip 29 in 2002), `team` from the team link's `title`, and `playerId` from the player link, or null without one. Throw if there are no picks. Share the table helpers in `scripts/lib/rosters.mjs` rather than copying them.
- [X] T026 [US3] In `scripts/lib/drafts.mjs`, add `parsePickOrigins(wikitext)`, returning `{ overall, name, from }` for each draft table row whose team cell starts "(from …". `from` is the text up to the first "via", "traded", "to", "rights", or punctuation. Handle piped links, `{{sortname|First|Last|…}}`, `{{small|…}}`, references, and comments. Skip forfeited picks (research R8).
- [X] T027 [US3] In `scripts/lib/drafts.mjs`, add `draftRecords(drafts, origins, firstSeasons)`, returning `{ records, skipped }`, with records keyed by player ID as in data-model.md:
  - Drafted: `year`, `round`, `pick`, `team`, and `from`, "present only when known and different from `team`". A player drafted twice uses the latest draft.
  - `from` needs the same overall pick and a matching name, ignoring accents, punctuation, and suffixes. Expand it to the team's full name in that year, covering moves and renames since 1984 (for example New Jersey Nets to 2011, Charlotte Bobcats 2004 to 2013, Washington Bullets to 1996, Vancouver Grizzlies, Seattle SuperSonics, Kansas City Kings) and the short and full forms in the articles ("L.A. Lakers", "LA Lakers", "Los Angeles Lakers").
  - Unrecognized owners ("LA", "Los Angeles and Washington") and name mismatches go in `skipped`, never in a record.
  - "`undrafted` only when every draft from 1984 to the player's first season was collected". Otherwise the player has no entry.
- [X] T028 [US3] Create `scripts/lib/drafts.test.mjs` covering T025 to T027, including the 2002 numbering gap, "(from Sacramento via Philadelphia)", an owner equal to the drafting team, an unrecognized owner, a mismatched name, `{{sortname}}`, a renamed team, a player drafted twice, undrafted, and unknown because a draft is missing.
- [X] T029 [US3] Create `scripts/scrape-drafts.mjs` and add `"scrape:drafts": "node scripts/scrape-drafts.mjs"` to `package.json`. Follow contracts/data-commands.md:
  - Fetch years from 1984 to the start year of the newest saved roster season that lack a draft file or a pick origins entry; `--year` re-fetches one.
  - Save `data/raw/basketball-reference/drafts/{year}.json` as each page arrives, at least 3 seconds apart.
  - Get all needed Wikipedia articles in one MediaWiki API request (revision content and ids, `formatversion=2`, following redirects) and merge them into `data/raw/wikipedia/draft-pick-origins.json`. Fail if an article is missing or the response is incomplete.
  - Use `fetchTextWithRetry`, so the project's generic user agent is sent.
  - Print skipped owners.
- [X] T030 [US3] In `scripts/build-rankings.mjs`, find each player's first season across all rosters and write `draftRecords` for those players to `data/processed/drafts.json`. Skip the file's creation only when no drafts have been collected.
- [X] T031 [US3] In `scripts/refresh-current-season.mjs`, run `scrape-drafts.mjs` after `scrape-rosters.mjs` when new weeks are found. The workflow already commits everything under `data/`.
- [X] T032 [US3] Run `npm run scrape:drafts` (43 drafts, about 2 minutes), then `npm run build:rankings`. Review the skipped owners. Confirm a second scrape makes no requests, and that at least 99% of players have a record (SC-004).

### App

- [X] T033 [P] [US3] Create `src/schemas/draft.ts` with a schema for the drafts file: player ID → drafted (`round` ≥ 1, `pick` ≥ 1, `year` ≥ 1984, `team`, optional `from`) or `undrafted: true`. Export the record type.
- [X] T034 [US3] Create `src/data/drafts.ts` exporting `loadDraft(playerId)`, which imports `data/drafts.json` dynamically so it stays out of the main bundle, parses it, caches the promise, and resolves to the record or `undefined`. A load or validation failure logs an error and resolves to `undefined`.
- [X] T035 [P] [US3] Move `possessive` from `src/pagePreviews/pages.ts` to a new `src/data/possessive.ts` and import it there.
- [X] T036 [US3] Create `src/components/PlayerStats/DraftLine.tsx`, taking a record or `undefined`, with the exact text in "Draft line" in contracts/player-history-page.md. Use muted text, ordinals for the pick (1st, 2nd, 3rd, 11th, 22nd), and words for rounds one to ten. Render nothing for `undefined`.
- [X] T037 [US3] In `src/routes.tsx`, return `draft: loadDraft(playerId)` from `playerHistoryLoader`. In `src/views/PlayerHistoryView.tsx`, read it with `use` and render `DraftLine` directly under the `<h1>`.

### Tests

- [X] T038 [P] [US3] Create `src/components/PlayerStats/DraftLine.test.tsx` covering each row of the contract's table, ordinals including 11th to 13th, and possessives with and without a final "s".
- [X] T039 [US3] Create `src/data/drafts.test.ts` for a known player, a missing player, and an invalid file. In `src/views/PlayerHistoryView.test.tsx`, mock `data/drafts.json` and check that the line shows, and that the page still works with no record.
- [X] T040 [US3] In `src/data/realData.test.ts`, check that `drafts.json` validates, that at least 99% of players have a record, and these records: Curry (2009, round 1, pick 7, no `from`), Jaylen Brown (`from` Brooklyn Nets), Luka Dončić (Atlanta Hawks), Kevin Durant (Seattle SuperSonics), and Udonis Haslem (undrafted).

**Checkpoint**: All three stories work.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T041 [P] Update `README.md`: add `scrape:drafts`, say that `scrape:rosters` also saves postseason stats, add the steps to run after a postseason ends (contracts/data-commands.md), mention drafts in "Weekly refresh", and credit Wikipedia for pick origins.
- [X] T042 [P] In `specs/020-player-history-page/spec.md`, note that this feature supersedes the "regular season stats only" assumption. The file already has uncommitted edits, so change only that line and tell the user the two sets of edits share a file.
- [X] T043 Run `npm run lint`, `npm test`, and `npm run build`, and fix any failures.
- [X] T044 Work through "Check in the browser" in `specs/027-player-draft-postseason/quickstart.md`, including the 375 px width and `npm run preview` under the site's sub-path.
- [X] T045 Compare at least 20 postseason lines (SC-003) and 20 draft lines (SC-005) with Basketball-Reference, as described at the end of `specs/027-player-draft-postseason/quickstart.md`. Space page requests 3 seconds apart.

---

## Dependencies & Execution Order

- **T001** comes first. After it, US1, US2, and US3 can start in any order.
- **US1**: T002 → T003 → T004. T005 needs T002, T006 needs T003, and T007 needs T005 and T006. T008 → T009 → T010 → T013 → T014. T013 also needs T011. T015 needs T011, T016 needs T010, T017 needs T013 and T016, and T018 needs T007 and T009.
- **US2**: T019 → T021 → T022, which also needs T020. T023 needs T019, and T024 needs T022.
- **US3**: T025 → T026 → T027 → T028. T029 needs T026, T030 needs T027, T031 needs T029, and T032 needs T029 and T030. T033 and T032 → T034 → T037. T035 → T036 → T037. T038 needs T036, T039 needs T037, and T040 needs T032 and T033.
- **Polish**: T041 and T042 any time after the stories. T043 → T044 → T045.

Shared files, so do not edit them from two stories at once: `scripts/build-rankings.mjs` and `scripts/lib/rosters.mjs` (US1, US3), `src/routes.tsx` (US2, US3), and `src/views/PlayerHistoryView.tsx`, its test, and `src/data/realData.test.ts`.

## Parallel Examples

- **US1**: T008, T011, and T012 alongside T002 to T006, since the app and scripts are separate files.
- **US2**: T019 and T020 together.
- **US3**: T033 and T035 alongside T025 to T031.
- **Waiting on requests**: app tasks can go on while T007 or T032 downloads. T007 and T032 both use Basketball-Reference, so never run them at the same time.

## Implementation Strategy

1. **MVP**: T001, then US1. It is the largest gain and can ship alone.
2. **US2**: small, needs no data, and can ship at any point.
3. **US3**: the most new code. If pick origins prove unreliable, it can ship without them, because the spec treats them as best effort.
4. Finish with Phase 6.
