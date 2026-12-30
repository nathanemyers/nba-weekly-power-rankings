# Data Model: Switch the All-in-One Stat from PER to BPM

One field is renamed and gets a new meaning in three shapes. Everything else is unchanged.

## Player season line

Regular season (`rosters`) and postseason (`playoffStats`) entries in `data/processed/seasons/{season}.json`.

| Field | Before | After |
|---|---|---|
| `per` | number or `null` | removed |
| `bpm` | not present | number or `null` |

- Comes from `bpm` on the player's `advanced` or `advancedPost` row for that team. Blank becomes `null`.
- Can be negative. No range limit, because small samples run from about -136 to 89.
- Takes the position `per` had in the object.

## Career season

`career.seasons[]` in `data/processed/draft-classes/{year}.json`.

| Field | Before | After |
|---|---|---|
| `per` | number or `null` | removed |
| `bpm` | not present | number or `null` |

- The average over the season's teams, weighted by `g × mpg` and rounded to one decimal.
- Teams with no BPM or no minutes are left out. `null` if none are left.

## Rating cutoffs

`STAT_BREAKPOINTS` in `src/components/PlayerStats/statRating.ts`.

| Stat | low | high | elite |
|---|---|---|---|
| `per` | removed | | |
| `bpm` | -2.6 | 0.8 | 2.7 |

| Value | Rating | Color |
|---|---|---|
| 2.7 or more | elite | purple |
| 0.8 to under 2.7 | good | green |
| -2.6 to under 0.8 | fair | yellow |
| under -2.6 | poor | red |

`null` is not rated. Regular season lines under 10 games or 10 minutes per game are not rated and are gray.

## Validation

The schemas require `bpm` to be present, so data built before the change fails to load. Data and code must ship together.
