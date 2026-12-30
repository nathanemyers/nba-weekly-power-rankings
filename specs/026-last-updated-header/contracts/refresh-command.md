# Contract: `npm run refresh:current`

Changes the [spec 025 contract](../../025-current-season-weekly-scrape/contracts/refresh-command.md). Anything not listed here stays the same.

## Steps

1. Scrape NBA.com and find new ranked weeks, as before. Any failed article fails the run.
2. If there are new weeks, refresh rosters and rebuild the season data, as before.
3. **New**: once everything above has succeeded, write today's US Eastern date to `data/processed/last-updated.json`.
4. Report the outputs below.

## Outputs

| Output | New weeks found | Nothing new, first run that day | Nothing new, date already saved |
|---|---|---|---|
| `changed` | `true` | `true` | `false` |
| `season` | e.g. `2026-27` | empty | empty |
| `weeks` | e.g. `12` | empty | empty |
| `date` | e.g. `2027-01-05` | e.g. `2027-01-08` | e.g. `2027-01-08` |

`changed` now means "there is something to publish", not "there are new weeks". Use `weeks` to tell the two apart.

The summary line becomes `refresh: changed=<bool> season=<name|-> weeks=<list|-> date=<YYYY-MM-DD>`.

## Failure

A non-zero exit never writes the date file.
