---

description: "Task list for Season Draft Tab"
---

# Tasks: Season Draft Tab

**Input**: Design documents from `specs/028-season-draft-tab/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Included where the plan lists test files. Use Vitest (`npm test`).

**Organization**: Tasks are grouped by user story. The class data is foundational because every story reads it. US2, US3, and US4 each add one part to the rows US1 creates.

**Rules for every task** (from AGENTS.md):

- Never run `npm run build:summaries` or `scripts/build-summaries.mjs`.
- Comments are one sentence at most.
- No `Map`/`Set` or `useMemo`. This feature needs no `useEffect` or `useRef`.
- Tailwind classes only, never built from variables, with no colors outside `src/index.css`.
- Clickable elements use `cursor-pointer`. Do not edit files in `src/components/ui/`.
- Application code imports only from `data/processed/` (the `data/*` alias), never from `data/raw/`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on unfinished tasks)
- **[Story]**: Which user story this task belongs to (US1 to US4)

---

## Phase 1: Setup

- [X] T001 Fetch `origin`, then create and switch to branch `028-season-draft-tab` from `origin/master`, keeping the uncommitted `specs/028-season-draft-tab/` files.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build, ship, and load one file per draft class.

- [X] T002 Export `draftingTeam` from `scripts/lib/drafts.mjs` without changing it.
- [X] T003 Create `scripts/lib/draft-classes.mjs` with `careerSummaries(seasons)`. It takes the built season outputs, oldest first, and returns player ID → `{ name, career }` as defined in data-model.md:
  - `seasons`: one entry per regular season. `g` is the sum over teams, `mpg` is total minutes divided by `g`, and `per` is averaged by `g × mpg` over stints that have a PER, or `null` if none does. Round `mpg` and `per` to 1 decimal.
  - `teams`: "Each team once, in the order first joined; includes postseason-only teams". Order a season's teams by the `joinedFrom`/`leftFor` chain, and put a postseason-only team last in its season.
  - `titles` and `finalsLosses`: count seasons where `playoffStats` has the player on a team whose `playoffs` stage is `champion` or `finals`.
  - `awards`: "Wins (`MVP-1`) and selections (`AS`, `NBA1`) only; no voting finishes".
  - `retired`: the year the player's last season ended, set only when that season is before the newest season with a `champion` in `playoffs`. A postseason appearance counts as playing.
  - `name`: from the newest roster entry.
- [X] T004 In `scripts/lib/draft-classes.mjs`, add `draftClass(draft, careers, latestSeason)`, returning `{ year, latestSeason, picks }`. Leave out picks with no name, keep the other picks' numbers, and name teams with `draftingTeam`. Omit `playerId` and `career` when there is none. Throw with the draft year and pick if "a class has no named picks" or "a player appears twice within one class".
- [X] T005 Create `scripts/lib/draft-classes.test.mjs` covering T003 and T004: a mid-season trade (weighted PER, team order), a missing PER, a return to a former team, a missed season, a postseason-only final team, a title without a postseason appearance (not counted), voting finishes left out, active and retired either side of the newest finished season, a player who never played, a forfeited pick, and both errors.
- [X] T006 In `scripts/build-rankings.mjs`, keep each season's output in memory. After writing `drafts.json`, clear and rewrite `data/processed/draft-classes/`: one `{year}.json` for each season with a finished bracket whose draft (the year the season ended) is saved, plus a generated `index.ts` exporting `draftClassLoaders: Record<string, () => Promise<{ default: unknown }>>`, in the style of `seasons/index.ts`. Print the year when a finished season has no saved draft. Write an empty `index.ts` if there are no drafts, so the app still builds.
- [X] T007 Run `npm run build:rankings` twice. Confirm 23 class files (2004 to 2026), each under 100 KB; no changes to `data/processed/seasons/` or `data/processed/drafts.json`; and no difference between runs. If TypeScript or ESLint does not pick up the generated `index.ts`, add `data/processed/draft-classes` to `include` in `tsconfig.app.json`.
- [X] T008 [P] Create `src/schemas/draftClass.ts` with Zod schemas and inferred types `DraftClass`, `DraftSelection`, `Career`, and `CareerSeason`. Follow data-model.md: `year` "2004 or later"; `picks` "at least one"; `round` and `pick` "1 or more"; `per` "number or null"; and "`playerId` must be present when `career` is".
- [X] T009 Create `src/data/draftClasses.ts` with `getDraftYear(season)` and `loadDraftClass(year)`, following contracts/draft-class-data.md. `loadDraftClass` "never rejects, and returns the same promise each time": cache failures too, log them with `console.error`, and resolve to `undefined`. `getDraftYear` must return `undefined` for season names that are not years.
- [X] T010 Create `src/test/draftClassFixtures.ts` with a small class (two rounds, holding an active star with titles, a retired journeyman, a one-season player, and a player who never played) and a helper that builds a `data/draft-classes` module mock. Create `src/data/draftClasses.test.ts` covering a completed season, a season in progress, a missing class, an invalid file, a failed import, and that repeated calls return the same promise.
- [X] T011 In `src/data/realData.test.ts`, check the committed classes: every one parses; every completed season has one; and every pick in it that has a career matches `titles`, `finalsLosses`, and award counts worked out from `getPlayerHistory` (SC-004). In `scripts/lib/draft-classes.test.mjs`, check that every named pick in `data/raw/basketball-reference/drafts/` from 2004 on is in its class file (SC-002).

**Checkpoint**: Class data is committed, validated, and loadable. No visible change yet.

---

## Phase 3: User Story 1 - Browse a season's draft class (Priority: P1) 🎯 MVP

**Goal**: A Draft tab on completed seasons lists every pick with its number, player, and drafting team.

**Independent Test**: Open 2008-09, choose Draft, and see 60 picks of the 2009 draft, from Blake Griffin (Clippers) and including Stephen Curry (7th, Warriors). The tab is disabled on 2026-27.

- [X] T012 [US1] Create `src/components/DraftPane/DraftPickRow.tsx`: a list item with the pick number, name, and the drafting team's logo and name. The name links to `/playerHistory/{id}` only when the pick has a career. Without one, show "Has not played in the NBA". Use the responsive grid from contracts/draft-tab-ui.md, leaving room for the later parts.
- [X] T013 [US1] Create `src/components/DraftPane/DraftPane.tsx`, taking `year`. Read the class with `use(loadDraftClass(year))` inside `Suspense`, with "Loading draft…" as the fallback and "Draft data could not be loaded." when it is undefined. Show the heading "2009 NBA Draft", then one `Card` per round with an ordered list of rows. Keep `min-h-svh` in every state.
- [X] T014 [US1] In `src/components/DetailTabs.tsx`, add the `draft` tab, labeled "Draft": last in `TABS`, `PINNED_ORDER`, and `UNPINNED_ORDER`; available when `getDraftYear(season)` returns a year; and showing `DraftPane` whichever teams are selected.
- [X] T015 [P] [US1] Create `src/components/DraftPane/DraftPane.test.tsx`: picks grouped and in order, team names, links only for players with a career, the never-played text, and the failed state.
- [X] T016 [US1] Update `src/components/DetailTabs.test.tsx`, mocking `data/draft-classes`: Draft is enabled for a completed season with a class, disabled for one in progress or without a class, never the default tab, and the same with a team selected. Check that no class is loaded until the tab is chosen (SC-006).

**Checkpoint**: The tab is useful and can ship alone.

---

## Phase 4: User Story 2 - Compare how careers developed (Priority: P1)

**Goal**: Each player who has played has a small PER graph on scales shared by the whole class.

**Independent Test**: In the 2009 class, Curry's line runs to 2026-27 and Thabeet's stops at 2013-14 on the same scales.

- [X] T017 [US2] Create `src/components/TrendMinimap/BandedLine.tsx` by moving the SVG and clipped color bands out of `src/components/TrendMinimap/TrendMinimap.tsx`. It takes the path, bands (name, top, bottom, class name), size, and `className`, plus optional children drawn in the same SVG. Make `TrendMinimap` use it with the same output. `src/components/TrendMinimap/TrendMinimap.test.tsx` must pass unchanged.
- [X] T018 [P] [US2] In `src/components/PlayerStats/statRating.ts`, loosen `isRatable` to accept anything with `g` and `mpg`.
- [X] T019 [US2] Create `src/components/PerMinimap/PerMinimap.tsx`, taking a career's `seasons`, the class `year`, and `latestSeason`. Follow research.md R7 and contracts/draft-tab-ui.md:
  - PER 0 to 30, with values outside drawn at the edge; seasons from the one starting in `year` to `latestSeason`, without dividing by zero when they are the same.
  - Four bands from `STAT_BREAKPOINTS.per` in the `stat-*` stroke classes. Points failing `isRatable`, and segments touching them, go in a separate muted path.
  - Break the line at missed seasons and null PER. Draw a point with no neighbor as a zero-length segment so its round cap shows.
  - Hide the SVG from screen readers and give the text "PER by season, 2009-10 to 2026-27. Best 31.5 in 2015-16.", choosing the best from ratable seasons and leaving out that sentence if there are none.
- [X] T020 [P] [US2] Create `src/components/PerMinimap/PerMinimap.test.tsx`: the same PER and season give the same position for two players, clamping, gaps, a lone dot, a class with one possible season, the muted path, and the text with and without a best season.
- [X] T021 [US2] Show `PerMinimap` in `src/components/DraftPane/DraftPickRow.tsx` for players with a career, and add the one-line key to `src/components/DraftPane/DraftPane.tsx`: "PER by season", and that muted parts are under 10 games or 10 minutes per game, using `MIN_RATED_GAMES` and `MIN_RATED_MINUTES`. Extend `src/components/DraftPane/DraftPane.test.tsx`.

**Checkpoint**: Careers can be compared at a glance.

---

## Phase 5: User Story 3 - See what each player achieved (Priority: P2)

**Goal**: Rows show title and lost Finals emojis with counts, and up to three award badges.

**Independent Test**: In the 2009 class, Curry shows 💍×4, 🏆×2, and an MVP badge. A player with no titles or awards shows none.

- [X] T022 [US3] Create `src/components/DraftPane/CareerHonors.tsx`. Show 💍 and 🏆 from `PLAYOFF_MEDALS` with counts when above zero, then `getCareerAwardsHighlights(awards, 3)` as `AwardBadge` with counts. Render nothing when there are none. Wrap each in a `TooltipTrigger` that renders its own button (not `asChild`: `AwardBadge` ignores the props it would be given). Tooltip and accessible name read like "NBA champion, 4 times", or "once" for one.
- [X] T023 [US3] Show `CareerHonors` in `src/components/DraftPane/DraftPickRow.tsx`. In `src/components/DraftPane/DraftPane.test.tsx`, cover counts, no emoji for earlier exits, the three-badge limit and order, an empty career, and a tooltip opening on keyboard focus.

**Checkpoint**: Achievements show for every class.

---

## Phase 6: User Story 4 - See where each player went and when they finished (Priority: P2)

**Goal**: Rows show each team played for and either "Active" or "Retired" with a year.

**Independent Test**: In the 2009 class, Griffin shows Clippers, Pistons, Nets, Celtics and "Retired 2023". Curry shows only the Warriors and "Active".

- [X] T024 [US4] In `src/components/DraftPane/DraftPickRow.tsx`, add a wrapping list named "Teams played for" with one `TeamLogo` per team, using the team's name as alt text and title, and the status text "Active" or "Retired 2023". Show neither for a player with no career.
- [X] T025 [US4] In `src/components/DraftPane/DraftPane.test.tsx`, cover team order, both statuses, a drafting team missing from the teams played for, and a player who never played.

**Checkpoint**: All stories are complete.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T026 [P] Update `README.md`: `build:rankings` also writes `data/processed/draft-classes/`, the weekly refresh collects a draft only once the next season's rankings start, and the steps to show one sooner (`scrape:playoffs`, `scrape:rosters -- --season <season>`, `scrape:drafts -- --year <year>`, `build:rankings`).
- [X] T027 Run `npm run lint`, `npm test`, and `npm run build`, and fix any failures.
- [X] T028 Work through "Check in the browser" in `specs/028-season-draft-tab/quickstart.md`, including the 375 px width, the unchanged ranking minimaps on a team's history page, and `npm run preview` under the site's sub-path.
- [X] T029 Compare at least 20 players with Basketball-Reference (SC-003), as described at the end of `specs/028-season-draft-tab/quickstart.md`. Include traded picks, relocated teams, and players who never played. Space page requests 3 seconds apart.

---

## Phase 8: Revision

- [X] T030 Replace the stacked rows with a table (pick, player, PER, teams, retired, and titles as winning team logos) in `src/components/DraftPane/`, delete `CareerHonors.tsx`, and drop `finalsLosses` and `awards` from the class files, schema, and tests. This supersedes the parts of T003, T011 to T013, and T022 to T025 that describe them.
- [X] T031 Add Years and Age columns. Ages use birth dates from the new `scripts/scrape-birthdates.mjs` and `scripts/lib/birthdates.mjs`.
- [X] T032 Link the draft row in `src/components/PlayerStats/DraftRow.tsx` to the Draft tab through `?tab=draft`, read in `src/components/DetailTabs.tsx`.

---

## Dependencies & Execution Order

- **Setup and data**: T001 → T002 → T003 → T004 → T005 → T006 → T007. T008 can start after T001. T009 needs T007 and T008, T010 needs T009, and T011 needs T007 and T009.
- **US1**: needs T010. T012 → T013 → T014 → T016. T015 needs T013.
- **US2**: needs US1. T017 and T018 → T019 → T020 and T021.
- **US3**: needs US1. T022 → T023.
- **US4**: needs US1. T024 → T025.
- **Polish**: T026 any time after T006. T027 → T028 → T029, after all stories.

US2, US3, and US4 don't need each other, but all edit `DraftPickRow.tsx` and `DraftPane.test.tsx`, so do T021, T023, and T024 to T025 one at a time.

## Parallel Examples

- **Foundational**: T008 alongside T002 to T007, since the app and scripts are separate files.
- **US1**: T015 alongside T014.
- **US2**: T017 and T018 together, then T020 alongside T021.
- **Across stories**: T017 to T020 alongside T022, before either touches the row.

## Implementation Strategy

1. **MVP**: Phases 1 to 3. The list of picks can ship alone.
2. **US2**: the graph is the main draw, so add it next.
3. **US3 and US4**: small additions using data already built, in either order.
4. Finish with Phase 7.
