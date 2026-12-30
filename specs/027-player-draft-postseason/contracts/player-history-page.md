# Contract: Player History Page

## Top row

- **Left**: a link styled as an outline button, with a left arrow and the text "Back to chart". It goes to `/{last chart season}`, or the latest season. Selected teams are not changed.
- **Right**: the existing player search.
- On narrow screens the search wraps below the button. The button shows while player data is still loading.

## Draft line

Directly under the player's name, in muted text.

| Record | Text |
|---|---|
| Drafted | 2009 draft: 7th pick, first round, by the Golden State Warriors |
| Drafted with another team's pick | 2016 draft: 3rd pick, first round, by the Boston Celtics with the Brooklyn Nets' pick |
| Undrafted | Undrafted |
| Unknown, or draft data failed to load | Nothing |

Rounds are written as words (first to tenth). Names ending in "s" take only an apostrophe.

## Postseason line

| Part | With a regular season row above | On its own |
|---|---|---|
| Season column | "Playoffs", indented | Season, then "Playoffs" indented below it |
| Team column | Empty, with the team's name for screen readers | Logo and name |
| Playoffs and Awards columns | Empty | Empty |
| Stat columns | Same columns and format as regular season rows | Same |

- **Colors**: always rated against the existing thresholds, never grayed. A missing value shows a dash with no color.
- **Name for assistive technology**: "{team} {season} playoffs". Regular season rows keep "{team} {season} season".
- **Click or Enter**: opens that season's chart with only that team selected.
- **Sticky columns**: the Season and Team columns stay visible while scrolling sideways, on both kinds of line.

## Color key

Its description says that regular season lines under 10 games or 10 minutes per game are gray and not rated.
