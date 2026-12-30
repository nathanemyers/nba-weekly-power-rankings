# Quickstart: Last Updated Header

Validates the feature end to end. See [data-model.md](data-model.md) for the file and [contracts/](contracts/) for the command and workflow.

## Prerequisites

Node 22, `npm ci`, and a clean `data/` folder. Never run `npm run build:summaries`; it spends API tokens.

## 1. Checks

```bash
npm run lint
npm test
npm run build
```

All pass.

## 2. The line on the page

```bash
npm run preview
```

Open the site under `/nba-weekly-power-rankings/` and confirm:

- "Last updated: ..." is directly under the title, smaller and muted, with the full month name and no time.
- Its date matches `data/processed/last-updated.json`.
- It stays the same when you pick a past season.
- At 320 and 375 pixels wide, it is readable, with no overlap or sideways scrolling.
- With the browser's time zone set to Tokyo and then Honolulu, the date is the same.
- Team and player history pages don't show it.

## 3. Invalid date

Change the date to `"nope"` with the dev server running. The line disappears and the rest of the page works. Restore the file.

## 4. The refresh command

```bash
npm run refresh:current
```

- **Nothing new**: only `last-updated.json` changes (or nothing, if it already had today's Eastern date), and the summary line shows `weeks=-`.
- **New weeks**: the season data changes too.
- **Second run the same day**: reports `changed=false`.

Undo it with `git checkout data/` and by deleting any new untracked files it added under `data/raw/`.

## 5. The live job (after merging)

Start **Weekly refresh** by hand on a day when the saved date is not today's and no new week is out. Confirm:

1. A pull request titled `Record weekly refresh on <date>` merges itself, with one file changed.
2. A deploy follows, and the live site shows the new date within an hour.
3. Starting the job again that day is green and opens no pull request.

Then merge any unrelated change and confirm the date does not move.
