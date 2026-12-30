# Implementation Plan: Last Updated Header

**Branch**: `026-last-updated-header` | **Date**: 2026-12-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/026-last-updated-header/spec.md`

## Summary

Show "Last updated: December 11, 2026" directly under the main title, and move the date on every successful weekly refresh run.

- **Data**: a small committed file, `data/processed/last-updated.json`, holds one calendar date.
- **Refresh command**: `npm run refresh:current` writes the date as its last step, whether or not it found new weeks.
- **Workflow**: a run with no new weeks now publishes the date file, and only that file, through the existing pull request, checks, merge, and deploy steps.
- **App**: the date is bundled with the site, validated with Zod, and shown by a small component in the `ChartView` header. An invalid date hides the line.

## Technical Context

**Language/Version**: TypeScript / React 19 (app); Node 22 ES modules (`scripts/`)

**Primary Dependencies**: Existing only: React, Zod, Tailwind CSS. No new dependencies.

**Storage**: One committed JSON file under `data/processed/`

**Testing**: Vitest (`npm test`), covering `src/**` and `scripts/**/*.test.mjs`

**Target Platform**: GitHub Pages (static site); GitHub Actions `ubuntu-latest` for the job

**Project Type**: Static single-page web app with build-time data scripts

**Performance Goals**: The line shows with the title, without waiting for season data. The live site shows the new date within 1 hour of a run finishing (SC-002).

**Constraints**: No backend and no runtime calls to third parties. `master` accepts changes only through a pull request. The job spends no API tokens (see research R2 for the held review runs). No `useMemo`, and no `useEffect` or `useRef` needed.

**Scale/Scope**: One date, one component, one script change, one workflow change. About 2 runs a week, each ending in a merged pull request and a deploy.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Status | Notes |
|---|---|---|
| I. Static hosting only | ✅ | The date ships inside the static build. |
| II. Data prepared at build time | ✅ | The date is a committed file under `data/processed/`. The browser never asks GitHub when the job ran. |
| III. Base-path-safe navigation | ✅ | No routes or asset addresses change. |
| IV. Respectful, offline collection | ✅ | No new requests to source sites. The app reads only from `data/processed/`. |
| V. Simplicity | ✅ | No new dependencies or infrastructure. |
| Data validation (Zod) | ✅ | The file is parsed before use, and invalid data falls back to no line. |
| Styling | ✅ | Tailwind utilities and the existing `muted-foreground` color. |

**After Phase 1 design**: still passes, with no violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/026-last-updated-header/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── refresh-command.md
│   └── weekly-refresh-workflow.md
├── checklists/requirements.md
└── tasks.md             # created by /speckit-tasks
```

### Source Code (repository root)

```text
data/processed/
└── last-updated.json                # new: the date, committed

scripts/
├── refresh-current-season.mjs       # write the date last; report new outputs
└── lib/
    ├── refresh.mjs                  # add the Eastern-date helper
    └── refresh.test.mjs             # cover it

src/
├── schemas/lastUpdated.ts           # new: schema for the file
├── data/
│   ├── lastUpdated.ts               # new: parse the file, or undefined if invalid
│   ├── lastUpdated.test.ts          # new
│   └── realData.test.ts             # check the committed file is valid
├── components/
│   ├── LastUpdated.tsx              # new: the line
│   └── LastUpdated.test.tsx         # new
├── views/ChartView.tsx              # render it under the <h1>
└── App.test.tsx                     # shown on the main page, for any season

.github/workflows/weekly-refresh.yml # publish date-only runs
README.md                            # update "Weekly refresh"
specs/025-current-season-weekly-scrape/spec.md  # note that FR-013 and SC-005 are superseded
```

**Structure Decision**: Keep the existing layout. The file sits beside `data/processed/seasons/`, not inside it, because `build:rankings` deletes and rebuilds that folder.

## Complexity Tracking

No constitution violations.
