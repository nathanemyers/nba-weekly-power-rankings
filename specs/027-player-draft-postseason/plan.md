# Implementation Plan: Player Draft and Postseason History

**Branch**: `027-player-draft-postseason` | **Date**: 2026-12-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/027-player-draft-postseason/spec.md`

## Summary

Add three things to the player history page: a button back to the chart, a draft line, and a "Playoffs" line under each season the player appeared in the postseason.

- **Postseason data**: Basketball-Reference's season pages, which `scrape:rosters` already reads, also hold a postseason table. The scraper keeps it, and `build:rankings` writes it into each season file as `playoffStats`.
- **Draft data**: a new `scrape:drafts` command collects each draft from Basketball-Reference, plus original pick owners from Wikipedia. `build:rankings` writes one record per player to `data/processed/drafts.json`.
- **Back button**: the season route records the last chart viewed in the tab's session storage. The player route reads it to build the button's link.
- **App**: `PlayerHistoryTable` adds the postseason lines, always color coded. A new `DraftLine` sits under the player's name.

## Technical Context

**Language/Version**: TypeScript / React 19 (app); Node 22 ES modules (`scripts/`)

**Primary Dependencies**: Existing only: React, React Router, Zod, Tailwind CSS, shadcn/ui. No new dependencies.

**Storage**: Committed JSON under `data/raw/` and `data/processed/`; `sessionStorage` for the last chart season

**Testing**: Vitest (`npm test`), covering `src/**` and `scripts/**/*.test.mjs`

**Target Platform**: GitHub Pages (static site)

**Project Type**: Static single-page web app with build-time data scripts

**Performance Goals**: Season files grow by about 10% (roughly 35 KB each before compression). Draft data (about 200 KB before compression) loads only on the player page.

**Constraints**: No backend and no third-party calls at run time. 3 seconds between Basketball-Reference requests. No `useMemo`, and no `useEffect` or `useRef` needed.

**Scale/Scope**: 2,452 players, 23 completed postseasons of about 215 player lines each, 43 drafts (1984 to 2026). One-time collection of 89 Basketball-Reference requests and 1 Wikipedia request.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Status | Notes |
|---|---|---|
| I. Static hosting only | ✅ | All data ships as static files. The page works when session storage is empty or blocked. |
| II. Data prepared at build time | ✅ | Both data sets are committed under `data/processed/`. |
| III. Base-path-safe navigation | ✅ | No new addresses. The button is a router link to an existing season address. |
| IV. Respectful, offline collection | ✅ | Pages used are allowed by robots.txt, requests are spaced 3 seconds apart, and saved data is skipped. The one-time backfill fetches only pages whose postseason table was never stored. |
| V. Simplicity | ✅ | No new dependencies or infrastructure. |
| State and data layer | ✅ | The current season still comes only from the URL. The stored value is where the visitor was before, so it duplicates nothing (research R5). |
| Data validation (Zod) | ✅ | New season fields, the draft file, and the stored season are all parsed, with a safe fallback. |
| Styling | ✅ | Tailwind utilities, existing colors, and the shadcn/ui `Button`. |

**After Phase 1 design**: still passes, with no violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/027-player-draft-postseason/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── data-commands.md
│   └── player-history-page.md
├── checklists/requirements.md
└── tasks.md             # created by /speckit-tasks
```

### Source Code (repository root)

```text
data/
├── raw/
│   ├── basketball-reference/
│   │   ├── rosters/{season}.json    # add perGamePost and advancedPost
│   │   └── drafts/{year}.json       # new
│   └── wikipedia/draft-pick-origins.json  # new
└── processed/
    ├── seasons/{season}.json        # add playoffStats
    └── drafts.json                  # new

scripts/
├── scrape-rosters.mjs               # keep postseason tables; backfill saved seasons
├── scrape-drafts.mjs                # new
├── build-rankings.mjs               # write playoffStats and drafts.json
├── refresh-current-season.mjs       # collect a new season's draft
└── lib/
    ├── rosters.mjs, rosters.test.mjs   # postseason parsing and checks
    └── drafts.mjs, drafts.test.mjs     # new: parse drafts and origins, build records

src/
├── schemas/season.ts                # PostseasonEntry, playoffStats
├── schemas/draft.ts                 # new
├── types/nba.ts                     # expose the new types
├── data/
│   ├── seasonData.ts                # attach postseason stats to each team
│   ├── playerHistory.ts             # attach postseason lines to stints
│   ├── drafts.ts                    # new: load and parse drafts.json on demand
│   ├── lastChartSeason.ts           # new: read and write session storage
│   ├── realData.test.ts             # check the committed data
│   └── *.test.ts                    # cover the modules above
├── routes.tsx                       # record the season; load draft and back link
├── components/PlayerStats/
│   ├── PlayerHistoryTable.tsx       # postseason lines
│   ├── DraftLine.tsx, DraftLine.test.tsx  # new
│   ├── BackToChartButton.tsx        # new
│   ├── statColumns.tsx, statRating.ts, statRating.test.ts  # rate regardless of sample size
│   └── RatingKey.tsx                # say graying is for regular season lines
├── views/PlayerHistoryView.tsx, PlayerHistoryView.test.tsx
└── test/fixtures.ts, test/mockSeasons.ts

package.json                         # scrape:drafts
README.md                            # new command, postseason update steps, Wikipedia credit
specs/020-player-history-page/spec.md  # note the superseded assumption
```

**Structure Decision**: Keep the existing layout. `drafts.json` sits beside `data/processed/seasons/`, not inside it, because `build:rankings` deletes and rebuilds that folder.

## Complexity Tracking

No constitution violations.
