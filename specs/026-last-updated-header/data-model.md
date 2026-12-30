# Data Model: Last Updated Header

## Last update date

The calendar date the weekly refresh last ran successfully. One value for the whole site.

**File**: `data/processed/last-updated.json`

```json
{ "date": "2026-12-29" }
```

| Field | Type | Rules |
|---|---|---|
| `date` | string | Required. A real calendar date as `YYYY-MM-DD`, in US Eastern time. |

**Written by**: `scripts/refresh-current-season.mjs` only, as its last step.

**Read by**: `src/data/lastUpdated.ts`, which validates it and gives the app the date, or `undefined` if it is invalid.

**Shown as**: `Last updated: December 29, 2026`. Nothing shows when the value is `undefined`.

## When the date changes

| Event | Saved date | Live site |
|---|---|---|
| Run finds new weeks and its checks pass | Today | Moves, with the new data |
| Run finds nothing new and its checks pass | Today | Moves, nothing else changes |
| Second run on the same day, nothing new | Unchanged | Unchanged |
| Run fails while collecting | Not written | Unchanged |
| Run's checks fail | Today, on the unmerged branch only | Unchanged |
| Unrelated site change, or `build:rankings` run by hand | Unchanged | Unchanged |
