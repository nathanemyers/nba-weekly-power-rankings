# Research: Switch the All-in-One Stat from PER to BPM

All figures come from the saved raw files. "Qualifying" means at least 10 games and 10 minutes per game, the site's existing limit.

## R1. Source of BPM

**Decision**: Read `bpm` from the `advanced` and `advancedPost` rows already in `data/raw/basketball-reference/rosters/`.

**Rationale**: It sits beside `per` in the same rows, so the scraper and weekly refresh need no change. Every line with a PER has a BPM. It is blank for 5 regular season lines and 11 postseason lines. The 5 are players with 0 minutes.

**Alternatives considered**: Calculating BPM ourselves. Rejected because the values must match the source.

## R2. Replace `per` or keep both

**Decision**: Replace it in processed data, schemas and components.

**Rationale**: Nothing would read `per` after the switch. The raw data keeps it, so going back means reverting the change and rebuilding.

**Alternatives considered**: Shipping both fields, or a neutral name such as `allInOne`. Rejected as unused flexibility.

## R3. Color cutoffs

**Decision**: low -2.6, high 0.8, elite 2.7.

**Rationale**: These are the 25th, 75th and 90th percentiles of qualifying player-team lines from 2003-04 to 2025-26, the method the other stats use.

| Lines | Red | Yellow | Green | Purple |
|---|---|---|---|---|
| Color key | 25% | 50% | 15% | 10% |
| BPM, completed seasons | 23.9% | 50.1% | 15.6% | 10.4% |
| BPM, 2026-27 so far | 24.7% | 44.8% | 19.3% | 11.3% |
| PER today, completed seasons | 25.5% | 52.4% | 12.7% | 9.3% |

BPM is closer to the color key than PER is, and within the 3 points SC-004 allows.

**Alternatives considered**: Round numbers such as -2, 0 and 2, or the source's descriptive levels. Rejected because the key's percentages would be wrong.

## R4. Draft graph scale

**Decision**: -8 to 14 for every graph. Values outside are drawn at the edge.

**Rationale**: Of 8,984 qualifying player-seasons, 32 fall below -8 and 1 above 14. The color changes land at 51%, 60% and 75% of the way down, so stars have half the height to separate them.

**Alternatives considered**:
- -10 to 15: clips only 8 seasons, but flattens every line.
- -6 to 12: clips 203 low seasons.
- Adding a line at 0: left out because the color bands already show what is good, and 0 is not a cutoff.

## R5. Seasons split between teams

**Decision**: Average BPM weighted by minutes, using the existing code for PER.

**Rationale**: Weighted averages from the raw minutes matched the source's combined value within 0.15 for all 1,517 traded player-seasons checked. The build uses games times rounded minutes per game, so tiny rounding differences are possible, as with PER.

## R6. Negative values and zero

**Decision**: Keep the existing one-decimal formatting. No plus signs.

**Rationale**: The source publishes one decimal, so a value cannot round to "-0.0" on display. A combined season that rounds to negative zero is saved as `0` in JSON. No extra code is needed. A test covers a value of 0.

## R7. Explaining the stat

**Decision**: The column description is "Box Plus/Minus: points per 100 possessions compared with a league-average player, who is 0". The Draft tab's key line gets a short version.

**Rationale**: The median qualifying value is -0.9, so visitors need to know that 0 is average. This uses the existing hover description, with no new component.

## R8. Postseason lines

**Decision**: No change to the rules. Colors, chevrons and small samples work as they do for PER.

**Rationale**: BPM is a rate. Extreme values do occur (-135.9 to 88.8, in a few minutes of play), but PER has the same behavior and the spec keeps the rule. With the regular season cutoffs, about 26% of postseason lines would be purple, up from 14% for PER, mostly because of small samples. The comparison must show this so the maintainer can weigh it.

## R9. Form of the comparison

**Decision**: A small Node script, `specs/029-per-to-bpm/compare.mjs`, prints Markdown. The output and the decision are saved in `comparison.md`.

**Rationale**: It can be run again if the data or cutoffs change, adds nothing to the site, and keeps the evidence beside the decision.

**Alternatives considered**: A page on the site, or an `npm` script. Rejected because it is used once.

## R10. Component name

**Decision**: Rename `PerMinimap` to `BpmMinimap`.

**Rationale**: The scale and text belong to one stat, so the name should match it. A generic component with settings has only one user.

## R11. Label

**Decision**: Show `+/-`, as the maintainer asked. Hover and screen reader text say "Box Plus/Minus". Code and data keep the name `bpm`.

**Rationale**: "+/-" usually means the score change while a player is on the floor, so the full name is kept close by. Screen readers also read the symbols poorly. `bpm` matches the source and keeps the code unambiguous.
