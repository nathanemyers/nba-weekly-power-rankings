# Contract: Draft Tab

## Tab

- Label "Draft", last in the row, after "Awards".
- Disabled when `getDraftYear` returns nothing.
- Last in both default orders, so it never replaces a tab shown first today.
- Same contents whichever teams are selected.
- `?tab=draft` on a season's address opens the tab and scrolls to it. The draft row on a player's history page links there by click or Enter, when the site has that year's class.

## Pane

| State | Shows |
|---|---|
| Loading | "Loading draft…" |
| Failed | "Draft data could not be loaded." |
| Loaded | Heading "2009 NBA Draft", then one card per round titled "Round 1" and "Round 2", each with a table |

The pane is at least one screen tall in every state, so switching tabs does not make the page jump.

## Table columns

| Column | Content |
|---|---|
| Pick | Number within the round |
| Player | Name, linked to `/playerHistory/{id}` if the player has played, above the drafting team's logo and name at the time of the draft |
| Age | Age in whole years on draft night, or a dash if the birth date is not known |
| PER | `PerMinimap` |
| Teams | One logo per team played for, with the team's name as its alt text and title |
| Years | Number of regular seasons played, including the one in progress; missed seasons don't count |
| Retired | "Active" in green, or the year retired |
| Titles | The winning team's logo once per championship, oldest first, with its name as alt text and title; blank for none |

- A player who never played shows "Has not played in the NBA" across the last five columns.
- Columns line up between rounds.
- On narrow screens the table scrolls sideways inside its card with the Player column fixed. The page itself never scrolls sideways at 375 px.

## PER graph

- Same line weight and style as the team ranking minimap.
- Every graph in a class has the same size and scales, so positions compare between rows ([research R7](../research.md#r7-graph-scale-and-drawing)).
- Line color: purple 20 and up, green 17 to 20, yellow 11 to 17, red below 11. Muted for seasons under 10 games or 10 minutes per game.
- The line breaks at missed seasons and seasons with no PER. A lone season is a dot.
- The drawing is hidden from screen readers, with text in its place: "PER by season, 2009-10 to 2026-27. Best 31.5 in 2015-16." The best season is chosen from those with enough playing time. If there are none, the second sentence is left out.
- The heading area has a one-line key: "PER by season" and what the muted color means.
