# Contract: Player History Page

## Top row

- **Left**: a link styled as an outline button, with a left arrow and the text "Back to chart". It goes to `/{last chart season}`, or the latest season. Selected teams are not changed.
- **Right**: the existing player search.
- On narrow screens the search wraps below the button. The button shows while player data is still loading.

## Draft row

The last row of the history table. It is not clickable, and its accessible name is "Draft".

| Record | Season column | Team column | Pos column onward |
|---|---|---|---|
| Drafted | 2009 | Logo and name at the time | Drafted 1st Round 7th pick |
| Drafted with another team's pick | 2016 | Logo and name at the time | Drafted 1st Round 3rd pick (Brooklyn Nets' pick) |
| Undrafted | Undrafted | Empty | Empty |
| Unknown, or draft data failed to load | No row | | |

The logo is the franchise's current one. Names ending in "s" take only an apostrophe.

## Postseason line

| Part | With a regular season row above | On its own |
|---|---|---|
| Season column | The year the playoffs were played (2022 for 2021-22) | Season, then the playoff year below it |
| Team column | Playoff result, with the team's name for screen readers | Logo and name, then the playoff result below |
| Awards column | Empty | Empty |
| Stat columns | Same columns and format as regular season rows | Same |

- **Playoff result**: the medal icon and its text, such as "Lost in the second round". Narrow screens show only the icon. Empty when the team's finish is unknown.
- **Colors**: always rated against the existing thresholds, never grayed. A missing value shows a dash with no color.
- **Change from the regular season**: a small chevron after minutes and each rated stat, green and up when higher or red and down when lower than the row above. Its tooltip and accessible name read "Up from 24.5 in the regular season". Numbers stay lined up with the rows above. No chevron when the values are equal or missing, or the line is on its own.
- **Name for assistive technology**: "{team} {season} playoffs". Regular season rows keep "{team} {season} season".
- **Click or Enter**: opens that season's chart with only that team selected.
- **Alignment**: the Season column is right-aligned on every row, including its header and the draft row.
- **Sticky columns**: the Season and Team columns stay visible while scrolling sideways, on both kinds of line.

## Color key

Its description says that regular season lines under 10 games or 10 minutes per game are gray and not rated.
