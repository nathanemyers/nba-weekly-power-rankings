# Contract: Data Commands

## `npm run scrape:rosters`

Existing options (`--season`, `--force`) keep working.

| Situation | Behavior |
|---|---|
| Season page has postseason tables | Saves them as `perGamePost` and `advancedPost` |
| Season page has no postseason tables | Saves the season without them; not an error |
| Only one of the two tables is found | Fails |
| Saved season has a finished bracket but no postseason tables | Fetches 2 pages and adds the tables; nothing else in the file changes |
| Saved season is complete, or has no bracket | Skipped, no requests |

## `npm run scrape:drafts` (new)

| Situation | Behavior |
|---|---|
| No options | Fetches every draft from 1984 to the latest one that is not saved yet |
| `-- --year 2026` | Re-fetches that draft and its pick origins |
| Nothing missing | Makes no requests |
| Basketball-Reference or Wikipedia request fails | Retries, then exits non-zero; drafts already saved stay saved |
| Original owner not recognized | Prints the year, pick, and text, and leaves the owner out |
| Name at a pick differs between sources | Prints both names and leaves the owner out |

The latest draft is the one held in the summer before the newest saved roster season. Requests to Basketball-Reference are at least 3 seconds apart. Wikipedia is asked for all needed years in one request.

A year counts as saved only when both its draft file and its pick origins entry exist.

## `npm run build:rankings`

Also writes `playoffStats` into each season file and `data/processed/drafts.json`. Fails with the season, team, and numbers if a check in the [data model](../data-model.md) fails, or if a season with a finished bracket has no postseason tables. Makes no requests.

## `npm run refresh:current`

When it finds new weeks, also runs `scrape:drafts`. This makes requests only the first time a new season appears.

## Updating after a postseason ends

By hand, as playoff results are today: `scrape:playoffs`, then `scrape:rosters -- --season <season>`, then `build:rankings`.
