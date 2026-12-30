---

description: "Task list for Last Updated Header"
---

# Tasks: Last Updated Header

**Input**: Design documents from `specs/026-last-updated-header/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Included where the plan lists test files. Use Vitest (`npm test`).

**Organization**: Tasks are grouped by user story. US1 shows a committed date. US2 keeps that date current.

**Rules for every task** (from AGENTS.md):

- Never run `npm run build:summaries` or `scripts/build-summaries.mjs`.
- Comments are one sentence at most.
- No `Map`/`Set`, `useMemo`, `useEffect`, or `useRef`.
- Tailwind classes only, with no colors outside `src/index.css`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on unfinished tasks)
- **[Story]**: Which user story this task belongs to (US1, US2)

---

## Phase 1: Setup

- [X] T001 Fetch `origin`, then create and switch to branch `026-last-updated-header` from `origin/master`, keeping the uncommitted `specs/026-last-updated-header/` files.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The date file, which US1 reads and US2 writes.

- [X] T002 Create `data/processed/last-updated.json` containing `{ "date": "2026-12-29" }` with 2-space indentation and a trailing newline. First run `gh run list --workflow weekly-refresh.yml --status success -L 1`; if there is a newer successful run, use its US Eastern date instead (research R8).

**Checkpoint**: The date file exists, so both stories can start.

---

## Phase 3: User Story 1 - See when the site was last updated (Priority: P1) 🎯 MVP

**Goal**: "Last updated: December 29, 2026" shows directly under the main title.

**Independent Test**: Open the main page and confirm the line's date matches `data/processed/last-updated.json`, on the current season and a past one.

### Implementation

- [X] T003 [P] [US1] Create `src/schemas/lastUpdated.ts` exporting `LastUpdatedSchema`, a Zod object whose `date` is `z.iso.date()`. Rule from data-model.md: "Required. A real calendar date as `YYYY-MM-DD`, in US Eastern time."
- [X] T004 [US1] Create `src/data/lastUpdated.ts`. Export `parseLastUpdated(raw: unknown): string | undefined`, which returns the date, or logs `z.prettifyError` with `console.error` and returns `undefined` if validation fails, as `parseIndex` does in `src/data/seasonData.ts`. Export `lastUpdated`, the parsed value of `data/last-updated.json` (the `data/*` alias points to `data/processed/*`).
- [X] T005 [P] [US1] Create `src/components/LastUpdated.tsx`, a component taking `date?: string`. With no date it returns `null`. Otherwise it renders a `<p className="mt-1 text-sm text-muted-foreground">` reading `Last updated: ` followed by `<time dateTime={date}>` holding the date as full month name, day, and four-digit year. Format it with `toLocaleDateString('en-US', …)` from `${date}T00:00:00Z` with `timeZone: 'UTC'`, so no visitor's time zone shifts it.
- [X] T006 [US1] In `src/views/ChartView.tsx`, render `<LastUpdated date={lastUpdated} />` directly after the `<h1>`, inside the same `min-w-0` div and outside `Suspense`.

### Tests

- [X] T007 [P] [US1] Create `src/data/lastUpdated.test.ts`: `parseLastUpdated` returns a valid date, and returns `undefined` and logs an error for a missing field, `"nope"`, `"2026-02-30"`, and `null`.
- [X] T008 [P] [US1] Create `src/components/LastUpdated.test.tsx`: `2026-12-11` renders exactly "Last updated: December 11, 2026", it is not a heading, and no date renders nothing.
- [X] T009 [P] [US1] In `src/data/realData.test.ts`, check that `lastUpdated` from the committed file is defined.
- [X] T010 [US1] In `src/App.test.tsx`, mock `data/last-updated.json` with a fixed date. Check that the line shows on the main page, still shows the same date after choosing another season, and is absent from the team history page.

**Checkpoint**: US1 works alone and can ship. The date would then change only by hand until US2 lands.

---

## Phase 4: User Story 2 - The date stays correct on its own (Priority: P2)

**Goal**: Every successful weekly refresh run moves the date on the live site, including runs that find no new rankings.

**Independent Test**: Run `npm run refresh:current` twice on one day. The first run saves today's Eastern date, and the second reports `changed=false`. After merging, a manual workflow run with nothing new publishes only the date file.

### Implementation

- [X] T011 [US2] In `scripts/lib/refresh.mjs`, add `easternDate(now)`, which returns the `America/New_York` calendar date of a `Date` as `YYYY-MM-DD` using `Intl.DateTimeFormat`.
- [X] T012 [US2] In `scripts/lib/refresh.test.mjs`, cover `easternDate`: `2026-12-30T00:19:36Z` gives `2026-12-29` (winter), `2026-07-03T03:30:00Z` gives `2026-07-02` (summer), and `2026-12-30T15:00:00Z` gives `2026-12-30`.
- [X] T013 [US2] Update `scripts/refresh-current-season.mjs` to follow `specs/026-last-updated-header/contracts/refresh-command.md`:
  - After the rosters and rankings steps succeed, or straight after the scrape when there are no new weeks, compare today's `easternDate` with the date in `data/processed/last-updated.json`, and write the file only if it differs. Treat a missing or unreadable file as different.
  - Report `changed=true` if there are new weeks or the date was written, otherwise `changed=false`.
  - Add `date` to the stdout summary line and to `GITHUB_OUTPUT`. Leave `season` and `weeks` empty when there are no new weeks.
  - Update the header comment to mention the date. A failure at any step must exit before the date is written.
- [X] T014 [US2] Update `.github/workflows/weekly-refresh.yml` to follow `specs/026-last-updated-header/contracts/weekly-refresh-workflow.md`:
  - When `weeks` is not empty, keep `git add data/`, the current title, and the current body.
  - When `weeks` is empty, run `git add data/processed/last-updated.json` only, use the title `Record weekly refresh on <date>`, and use a body saying no new rankings were found and only the date changed, with the run link and the existing Claude Code footer.
  - Pass step outputs through `env`, not inline in shell, as the existing steps do. Leave the checks, merge, and deploy steps and their `changed == 'true'` conditions as they are.
- [X] T015 [P] [US2] Update "Weekly refresh" in `README.md`: every successful run records its date in `data/processed/last-updated.json`, which the site shows under the title, and a run with no new week publishes only that date. Remove "If there is no new week, it stops without changing anything."
- [X] T016 [P] [US2] In `specs/025-current-season-weekly-scrape/spec.md`, add a one-line note to FR-013 and SC-005 that spec 026 supersedes them: a run with nothing new now publishes the date only. Change nothing else there.

**Checkpoint**: Both stories work, and the date maintains itself.

---

## Phase 5: Polish & Validation

- [X] T017 Run `npm run lint`, `npm test`, and `npm run build`. All must pass.
- [X] T018 Follow section 2 of `specs/026-last-updated-header/quickstart.md` against `npm run preview` under `/nba-weekly-power-rankings/`: the line at desktop, 375, and 320 pixels wide, on a past season, and in two far-apart time zones. Then follow section 3, the invalid date.
- [X] T019 Follow section 4 of `specs/026-last-updated-header/quickstart.md`, running `npm run refresh:current` twice. This makes real requests to NBA.com, and to Basketball-Reference if a new week is out. Note `git status` for `data/` first, and undo only what the runs changed, keeping `data/processed/last-updated.json` from T002.
- [ ] T020 After merging, follow section 5 of `specs/026-last-updated-header/quickstart.md` to confirm the live job. Then set the status in `specs/026-last-updated-header/spec.md` to complete.

---

## Dependencies & Execution Order

- **T001 → T002**, then both stories can start.
- **US1**: T003 → T004 → T006, and T005 → T006 → T010. T007 and T009 follow T004. T008 follows T005.
- **US2**: T011 → T012 and T013 → T014. T015 and T016 can start any time after T001. US2 needs the file from T002 but no US1 code.
- **Polish**: T017 → T018 and T019, then merge → T020.

## Parallel Examples

- **US1**: T003 and T005 together, then T007, T008, and T009 together.
- **US2**: T015 and T016 alongside T011–T014.
- **Across stories**: US1 touches only `src/`. US2 touches only `scripts/`, the workflow, and docs.

## Implementation Strategy

1. **MVP**: T001–T010 show a correct date.
2. **Release both stories together.** US1 alone would go stale after the next scheduled run (Friday, January 1, 2027).
3. **T020 needs the live job**, so it can only be finished after merging.
