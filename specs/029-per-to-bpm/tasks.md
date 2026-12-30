# Tasks: Switch the All-in-One Stat from PER to BPM

**Input**: Design documents from `/specs/029-per-to-bpm/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: The project keeps tests beside its code and requires `npm test` to pass, so existing tests are updated with each change. New tests are listed only where behavior is new.

**Organization**: Story 1 comes first because its outcome decides whether anything else is built. `bpm` is then added beside `per`, each story switches its part of the site, and `per` is removed at the end. The site works after every phase.

**Rules for every task**: Follow `AGENTS.md`. No `useMemo`, no `Map` or `Set`, comments of one sentence at most, no color values in components. Never run `npm run build:summaries` or `scripts/build-summaries.mjs`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: The user story the task belongs to

**As built, 2026-12-30**: The maintainer skipped the comparison (T002 to T004) and decided to switch. `per` was replaced directly instead of being added to and then removed, with one data rebuild, because the whole change was made at once. T014's test is in `src/components/PlayerStats/statColumns.test.tsx`.

## Phase 1: Setup

- [X] T001 Create the branch `029-per-to-bpm` from `master` and confirm `npm run lint`, `npm test` and `npm run build` (scripts in `package.json`) pass before any change

---

## Phase 2: User Story 1 - Compare the two stats before committing (Priority: P1) 🎯 MVP

**Goal**: The maintainer has the evidence to choose, and records the choice.

**Independent Test**: `node specs/029-per-to-bpm/compare.mjs` prints every section in contracts/comparison.md, `git status` shows changes only under `specs/`, and `comparison.md` has a filled-in decision.

- [X] T002 (skipped by the maintainer) [US1] Create `specs/029-per-to-bpm/compare.mjs` following `contracts/comparison.md`. It reads every `data/raw/basketball-reference/rosters/*.json`, skips combined rows (`team_name_abbr` matching `/^(\dTM|TOT)$/`), and prints Markdown for the five sections: leaders, largest rating changes, color shares, postseason, and lines that change color. Qualifying is 10+ games and 10+ minutes per game (`mp / games`). PER cutoffs are 11, 17, 20 and BPM cutoffs are -2.6, 0.8, 2.7. Lines with a blank stat are left out of the shares. Use plain objects and arrays, write no files, and make no network requests
- [X] T003 (skipped by the maintainer) [US1] Run the script and check it against research.md R3: BPM shares of 23.9%, 50.1%, 15.6% and 10.4% in completed seasons, about 32% of lines changing color, and 2023-24 led by Joel Embiid in PER (34.1) and Nikola Jokić in BPM (13.2). Fix `specs/029-per-to-bpm/compare.mjs` if they differ
- [X] T004 (skipped by the maintainer) [US1] Create `specs/029-per-to-bpm/comparison.md` with a summary of at most five bullets, the empty decision block from `contracts/comparison.md`, and the script's output. The summary must mention that purple postseason lines go from about 14% to 26%
- [X] T005 [US1] **STOP**: ask the maintainer to decide, and record their decision, date and reason in `specs/029-per-to-bpm/comparison.md`. If it is "keep PER", mark the remaining tasks as not needed and end here

**Checkpoint**: No task below may start unless the recorded decision is "switch".

---

## Phase 3: Foundational - Add BPM beside PER

**Purpose**: Make `bpm` available everywhere without changing what visitors see.

**⚠️ CRITICAL**: Blocks Stories 2 and 3. T006 to T011 go in one commit, because the schemas require the new field in the data.

- [X] T006 In `scripts/lib/rosters.mjs`, have `statEntry` set `entry.bpm = advanced.bpm ?? null` right after `entry.per`. In `scripts/lib/rosters.test.mjs`, add `bpm` to `advancedRow` and `rawSeason`, expect it in the entry and key-list tests, and add tests that a blank BPM is `null` and a negative BPM is kept
- [X] T007 In `scripts/lib/draft-classes.mjs`, have `combinedSeason` also return `bpm`: "The average over the season's teams, weighted by `g × mpg` and rounded to one decimal. Teams with no BPM or no minutes are left out. `null` if none are left." Share the averaging with `per` through one small helper. In `scripts/lib/draft-classes.test.mjs`, cover a weighted trade with a negative value, one blank team, and all teams blank (after T006)
- [X] T008 [P] Add `bpm: z.number().nullable()` after `per` in `RosterEntrySchema` in `src/schemas/season.ts` and `CareerSeasonSchema` in `src/schemas/draftClass.ts`. It is required and has no range limit, because small samples run from about -136 to 89
- [X] T009 [P] Add `bpm` to the test data. In `src/test/fixtures.ts`: default -0.5, Paul Pierce 2.1, Kevin Garnett 8.2, Joe Scrub `null`, and Boston's postseason line `null`. In `src/test/draftClassFixtures.ts`, in file order: -0.5, 2.0, 3.5, 5.6, -2.0, 20.0, -1.0. In `src/pagePreviews/testSeasons.ts`: -0.5. In `src/data/seasonData.test.ts`: `null`
- [X] T010 [P] In `src/components/PlayerStats/statRating.ts`, add `'bpm'` to `RatedStat` and `bpm: { low: -2.6, high: 0.8, elite: 2.7 }` to `STAT_BREAKPOINTS`. In `src/components/PlayerStats/statRating.test.ts`, test both sides of each cutoff (-2.7 poor, -2.6 fair, 0 fair, 0.7 fair, 0.8 good, 2.6 good, 2.7 elite), and that `null` is unrated with and without small samples allowed
- [X] T011 Run `npm run build:rankings` to regenerate `data/processed/seasons/` and `data/processed/draft-classes/`, then run the comparison in quickstart.md step 2 and confirm that nothing but the stat changed (after T006, T007)

**Checkpoint**: Lint, tests and build pass, and the site looks the same as before.

---

## Phase 4: User Story 2 - See BPM in player tables and badges (Priority: P2)

**Goal**: Rosters, player history and top player badges show BPM, labeled "+/-".

**Independent Test**: The 2015-16 Golden State roster's last column is "+/-" with Stephen Curry at 11.9 in purple. His history page and the team's 2015-16 badge show the same value.

- [X] T012 [P] [US2] In `src/components/PlayerStats/statColumns.tsx`, change the last column to label `+/-`, title `Box Plus/Minus: points per 100 possessions compared with a league-average player, who is 0`, value `decimal(p.bpm)`, and `rated` and `compared` set to `'bpm'`. In `src/components/RosterPane.test.tsx`, update the phone, row value (2.1), missing value and header description tests
- [X] T013 [P] [US2] In `src/components/TeamHistory/TopPlayerBadges.tsx`, use `bpm` for the value and rating, and change the `aria-label` to `{name}, Box Plus/Minus {value}`. In `src/components/TeamHistory/TeamHistory.test.tsx`, expect 2.1, 8.2, -0.5 and `–`, with ratings good, elite, fair and unrated
- [X] T014 [US2] In `src/views/PlayerHistoryView.test.tsx`, update any PER values the tests expect to the BPM ones from T009, and cover a postseason BPM lower than the regular season's: it is colored and its chevron reads "Down from 2.1 in the regular season". Use a separate season or override for it, so the missing-value case in the shared fixtures stays covered (after T012)

**Checkpoint**: Tables and badges show BPM. The Draft tab still shows PER and works.

---

## Phase 5: User Story 3 - See BPM in draft class career graphs (Priority: P3)

**Goal**: Draft tab graphs show BPM on one shared scale that includes negative values.

**Independent Test**: In the 2009 class, Stephen Curry's hidden text gives the same best season and value as the highest qualifying BPM on his history page.

- [X] T015 [US3] Rename `src/components/PerMinimap/` to `src/components/BpmMinimap/` with `git mv`, including `PerMinimap.tsx` and `PerMinimap.test.tsx`, and rename the component, its props type and its import in `src/components/DraftPane/DraftPickRow.tsx`
- [X] T016 [US3] In `src/components/BpmMinimap/BpmMinimap.tsx`, read `bpm`, use `STAT_BREAKPOINTS.bpm`, and replace the 0 to 30 scale with `MIN_BPM = -8` and `MAX_BPM = 14`, drawing values outside at the edge. Change the hidden text to `Box Plus/Minus by season, {range}. Best {value} in {season}.` Keep the size, season span, gaps, dots and gray segments (after T015)
- [X] T017 [US3] Update `src/components/BpmMinimap/BpmMinimap.test.tsx` for the new field, scale and text. Edge values become 14 and above for the top and -8 and below for the bottom. Add tests that a negative season is drawn lower than one at 0, and that the best season can be negative (after T016)
- [X] T018 [P] [US3] In `src/components/DraftPane/DraftPane.tsx`, change the column heading to `+/-` with the same `title` as in T012, and the key line to `Lines show +/- (Box Plus/Minus) by season, where 0 is a league-average player. Gray means under {MIN_RATED_GAMES} games or {MIN_RATED_MINUTES} minutes per game.`
- [X] T019 [US3] In `src/components/DraftPane/DraftPane.test.tsx`, expect the `+/-` heading, no `Box Plus/Minus` text for a player who never played, and `Box Plus/Minus by season, 2009-10 to 2012-13. Best 5.6 in 2012-13.` for Active Star (after T016, T018)

**Checkpoint**: No visitor sees PER anywhere.

---

## Phase 6: Remove PER and Final Checks

- [X] T020 Remove `per` from `scripts/lib/rosters.mjs`, `scripts/lib/draft-classes.mjs`, `src/schemas/season.ts`, `src/schemas/draftClass.ts`, `src/components/PlayerStats/statRating.ts`, and the tests and test data beside them, including `src/test/fixtures.ts`, `src/test/draftClassFixtures.ts`, `src/pagePreviews/testSeasons.ts` and `src/data/seasonData.test.ts`. Inline the averaging helper from T007 if only one caller is left
- [X] T021 Run `npm run build:rankings` again to drop `per` from `data/processed/seasons/` and `data/processed/draft-classes/`, and repeat the comparison in quickstart.md step 2 (after T020)
- [X] T022 Run the search in quickstart.md step 3 over `src/` and `scripts/`, and confirm no `PER` is left and no visible or screen reader text says "BPM" (after T020)
- [X] T023 Run `npm run lint`, `npm test` and `npm run build` from `package.json` and fix any failure (after T021)
- [X] T024 Check every row of `specs/029-per-to-bpm/quickstart.md` step 4 in the browser, at desktop and phone widths (after T023)
- [X] T025 Set the status in `specs/029-per-to-bpm/spec.md` to complete, noting anything that ended up different from the plan (after T024)

---

## Dependencies & Execution Order

```text
T001 → Story 1 (T002 → T003 → T004 → T005) → decision
                                               ├─ keep PER: stop
                                               └─ switch: Foundational (T006–T011)
                                                            ├─ Story 2 (T012–T014)
                                                            └─ Story 3 (T015–T019)
                                                                  both → Phase 6 (T020–T025)
```

- **Story 1** depends only on setup.
- **Stories 2 and 3** each need the foundational phase and not each other. They can be done in either order.
- **Phase 6** needs both, because each still reads `per` until it is switched.

### Parallel Opportunities

- Foundational: T008, T009 and T010 touch different files and can run beside T006 and T007.
- Story 2: T012 and T013.
- Story 3: T018 can run beside T015 to T017.
- Stories 2 and 3 share no files.

### Parallel Example: Story 2

```text
T012: statColumns.tsx and RosterPane.test.tsx
T013: TopPlayerBadges.tsx and TeamHistory.test.tsx
```

## Implementation Strategy

**MVP**: Story 1 alone. It answers the question the feature was opened for, and no app code changes.

**After a decision to switch**: Do the foundational phase, Story 2, Story 3 and Phase 6 in order, checking the site at each checkpoint. Ship them in one pull request, so visitors never see two all-in-one stats.
