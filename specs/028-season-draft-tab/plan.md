# Implementation Plan: Season Draft Tab

**Branch**: `028-season-draft-tab` | **Date**: 2026-12-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/028-season-draft-tab/spec.md`

## Summary

Add a Draft tab to every completed season, listing the class drafted right after it with a career summary per player.

- **Data**: `build:rankings` writes one small file per draft class to `data/processed/draft-classes/`, combining the saved drafts with the rosters and playoff results it already reads. Birth dates are the only new data collected (research R11).
- **Loading**: a class loads only when its tab is opened, so visitors who don't open it download nothing extra.
- **App**: a new `DraftPane` lists picks by round. A new `PerMinimap` draws each career. It shares its banded line drawing with `TrendMinimap`, which is refactored without changing how it looks.

## Technical Context

**Language/Version**: TypeScript / React 19 (app); Node 22 ES modules (`scripts/`)

**Primary Dependencies**: Existing only: React, React Router, Zod, Tailwind CSS, shadcn/ui. No new dependencies.

**Storage**: Committed JSON under `data/processed/draft-classes/`

**Testing**: Vitest (`npm test`), covering `src/**` and `scripts/**/*.test.mjs`

**Target Platform**: GitHub Pages (static site)

**Project Type**: Static single-page web app with build-time data scripts

**Performance Goals**: Each class file is under 100 KB before compression. No added download when opening a season, beyond the short list of available classes.

**Constraints**: No backend and no third-party calls at run time. No `useMemo`, `useEffect`, or `useRef` needed. Loading state uses `Suspense`. No sideways page scrolling at 375 px.

**Scale/Scope**: 23 classes (2004 to 2026) of 58 to 60 players, up to 22 seasons each

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Status | Notes |
|---|---|---|
| I. Static hosting only | ✅ | Class files are static assets. |
| II. Data prepared at build time | ✅ | Career summaries are computed by `build:rankings` and committed. |
| III. Base-path-safe navigation | ✅ | No new addresses. Player links use the router. |
| IV. Respectful, offline collection | ✅ | Birth dates are fetched once, 3 seconds apart, from pages robots.txt allows. The app reads only `data/processed/`. |
| V. Simplicity | ✅ | No new dependencies. One new build module, one shared drawing component. |
| State and data layer | ✅ | The season comes from the URL. The class is a cached same-origin load, parsed before use, and is not copied to the store (research R2). |
| Data validation (Zod) | ✅ | Each class file is parsed. Invalid data shows a message instead of crashing. |
| Styling | ✅ | Tailwind utilities, existing theme colors, shadcn/ui `Card` and `Table`. |

**After Phase 1 design**: still passes, with no violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/028-season-draft-tab/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── draft-class-data.md
│   └── draft-tab-ui.md
├── checklists/requirements.md
└── tasks.md             # created by /speckit-tasks
```

### Source Code (repository root)

```text
data/processed/draft-classes/
├── {year}.json                      # new, 2004 to 2026
└── index.ts                         # new, generated loaders by year

scripts/
├── build-rankings.mjs               # write the class files and their index
└── lib/
    ├── drafts.mjs                   # export draftingTeam
    └── draft-classes.mjs, draft-classes.test.mjs   # new: careers and classes

src/
├── schemas/draftClass.ts            # new
├── data/
│   ├── draftClasses.ts, draftClasses.test.ts       # new: availability, loading, parsing
│   └── realData.test.ts             # check the committed classes
├── components/
│   ├── DetailTabs.tsx, DetailTabs.test.tsx         # add the tab
│   ├── DraftPane/
│   │   ├── DraftPane.tsx, DraftPane.test.tsx       # new: load and list a class
│   │   └── DraftPickRow.tsx         # new: one player
│   ├── TrendMinimap/
│   │   ├── BandedLine.tsx           # new: line drawing shared by both graphs
│   │   └── TrendMinimap.tsx         # use BandedLine
│   └── PerMinimap/PerMinimap.tsx, PerMinimap.test.tsx  # new
└── test/                            # draft class fixture and module mock

README.md                            # mention the new output folder
```

**Structure Decision**: Keep the existing layout. Class files get their own folder, which `build:rankings` clears and rewrites as it does `seasons/`. The weekly refresh workflow already commits everything under `data/`.

## Complexity Tracking

No constitution violations.
