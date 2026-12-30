# Contract: BPM on the Site

The visible label is `+/-`. Hover descriptions and screen reader text say `Box Plus/Minus`.

Values show one decimal, a leading `-` when negative, no plus sign, and `–` when missing.

## Roster and player history tables

| Property | Value |
|---|---|
| Position | Last stat column, where PER was |
| Label | `+/-` |
| Hover description | `Box Plus/Minus: points per 100 possessions compared with a league-average player, who is 0` |
| Color | Rated as `bpm` |
| Postseason chevron | Yes, against the regular season line |
| Phones | Hidden in compact tables, as PER was |

## Top player badges

- Visible: name and BPM in its rating color, gray for small samples.
- Screen readers: `{name}, Box Plus/Minus {value}`.
- Same players in the same order as before.

## Draft tab

- Column heading: `+/-`, with the same hover description as the tables.
- Key line: `Lines show +/- (Box Plus/Minus) by season, where 0 is a league-average player. Gray means under 10 games or 10 minutes per game.`
- Graph: scale -8 to 14, values outside drawn at the edge, color bands at 2.7, 0.8 and -2.6. Size, season span, gaps, dots and gray segments are unchanged.
- Screen readers: `Box Plus/Minus by season, {first} to {last}. Best {value} in {season}.` The best season comes from qualifying seasons, and may be negative. With none, that sentence is left out.

## Everywhere

No visible or screen reader text contains "PER" as a stat, "Player Efficiency Rating", or the abbreviation "BPM".
