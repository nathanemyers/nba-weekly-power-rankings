# Contract: Comparison

`node specs/029-per-to-bpm/compare.mjs` reads `data/raw/basketball-reference/rosters/` and prints Markdown. It writes no files and makes no network requests.

"Qualifying" means at least 10 games and 10 minutes per game with one team.

## Sections, in order

1. **Leaders**: the top 10 qualifying players by PER and by BPM, side by side, for 2015-16, 2023-24, 2025-26 and 2026-27.
2. **Largest rating changes**: the 10 player lines that rise most and the 10 that fall most, with season, team, games, minutes per game, both values and both colors. Limited to 1,500 or more minutes. Ordered by number of colors moved, then minutes.
3. **Color shares**: the share of lines in each color for both stats, for completed seasons and the current season, beside the color key.
4. **Postseason**: the same shares for all postseason lines, and the five highest and lowest BPM values with their minutes.
5. **Lines that change color**: the share of qualifying lines in completed seasons.

## Decision

`comparison.md` holds the output, a summary of no more than five bullets at the top, and this block, which the maintainer fills in:

```text
Decision: switch | keep PER
Date:
Reason:
```

No change under `src/`, `scripts/` or `data/` may be made for this feature until it is filled in with "switch".
