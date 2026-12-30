# Contract: Draft Class Data

## `npm run build:rankings`

Also clears and rewrites `data/processed/draft-classes/`. Makes no requests.

| Situation | Behavior |
|---|---|
| Season has a finished bracket and its draft is saved | Writes `{year}.json` and lists it in `index.ts` |
| Season has no finished bracket | No class |
| Finished season's draft is not saved | No class; prints the missing year |
| Pick has no player name | Left out; later picks keep their numbers |
| A [build check](../data-model.md#build-checks) fails | Exits non-zero |

Output is the same on every run with the same input. Season files and `drafts.json` do not change.

## `data/processed/draft-classes/index.ts`

Exports `draftClassLoaders`, a record of year to a function importing that year's file.

## `src/data/draftClasses.ts`

| Function | Result |
|---|---|
| `getDraftYear(season)` | The year the season ended, if the season is completed and has a class; otherwise `undefined` |
| `loadDraftClass(year)` | The parsed class, or `undefined` if it is missing, fails to load, or is invalid; never rejects, and returns the same promise each time |
