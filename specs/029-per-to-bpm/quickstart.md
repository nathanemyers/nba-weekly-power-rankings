# Quickstart: Checking the Switch from PER to BPM

Do **not** run `npm run build:summaries`. It costs money and is not needed.

## 1. Comparison (Story 1)

Skipped: the maintainer chose to switch without it, so this script does not exist.

```bash
node specs/029-per-to-bpm/compare.mjs
```

Expect the sections in [contracts/comparison.md](./contracts/comparison.md). Spot checks:

- 2023-24 leaders: Joel Embiid by PER (34.1), Nikola Jokić by BPM (13.2).
- BPM color shares in completed seasons: about 24%, 50%, 16% and 10%.
- About 32% of lines change color.

`git status` should show changes only under `specs/`. Stop here until the decision is recorded.

## 2. Rebuild the data

```bash
npm run build:rankings
```

Then confirm that only the stat changed. This compares every season and draft class with `master`, ignoring `per` and `bpm`:

```bash
for f in $(git ls-files 'data/processed/seasons/*.json' 'data/processed/draft-classes/*.json'); do diff -q <(git show master:$f | jq -S 'del(.. | .per?, .bpm?)') <(jq -S 'del(.. | .per?, .bpm?)' $f) >/dev/null || echo "changed: $f"; done
```

Expect no output.

## 3. Automated checks

```bash
npm run lint
```

```bash
npm test
```

```bash
npm run build
```

Look for leftovers:

```bash
grep -rnE "\bPER\b|'per'|\.per\b|\bper:|PerMinimap|Efficiency Rating" src scripts
```

Expect only two lines in `scripts/lib/rosters.test.mjs`, which test the parser with a raw source row.

## 4. On the site

Run `npm run dev` and check against [contracts/bpm-display.md](./contracts/bpm-display.md):

| Where | Expect |
|---|---|
| 2015-16, Golden State roster | Last column is headed +/-, and hovering gives the full name. Stephen Curry 11.9, purple. No PER column. Players in the same order as before |
| Stephen Curry's history, 2015-16 | 11.9. The postseason line has its own BPM with a color and chevron |
| Golden State team history, 2015-16 badges | Curry shows 11.9 |
| 2014-15, Detroit roster | Andre Drummond -0.1, yellow |
| 2005-06, any roster with a player with no BPM | A dash, no color |
| 2008-09, Draft tab | Heading says +/- and the key says +/- (Box Plus/Minus). Curry's hidden text names his best qualifying season, currently 12.3 in 2026-27, which can change as that season goes on |
| 2026-27 rosters | A normal mix of colors |
| Phone width | The +/- column is hidden where PER was |
