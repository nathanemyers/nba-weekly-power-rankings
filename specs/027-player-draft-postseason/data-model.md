# Data Model: Player Draft and Postseason History

## Raw data

### `data/raw/basketball-reference/rosters/{season}.json` (extended)

| Field | Type | Notes |
|---|---|---|
| `perGamePost` | rows | Postseason per-game table, same shape as `perGame`. Absent until the season has one. |
| `advancedPost` | rows | Postseason advanced table, same shape as `advanced`. Absent until the season has one. |

Both are present or both are absent.

### `data/raw/basketball-reference/drafts/{year}.json` (new)

| Field | Type | Notes |
|---|---|---|
| `year` | number | 1984 or later |
| `source` | URL | Page the picks came from |
| `picks[]` | list | In draft order |
| `picks[].round` | number | From the round heading |
| `picks[].pick` | number | Position within the round, counted from 1 |
| `picks[].overall` | number | As printed; may skip numbers (2002 has no 29) |
| `picks[].team` | string | Full name at the time, such as "Seattle SuperSonics" |
| `picks[].playerId` | string or null | Null for picks who never played in the NBA |
| `picks[].name` | string | Used to match pick origins |

### `data/raw/wikipedia/draft-pick-origins.json` (new)

Keyed by year. Each entry has the article's `revision` and `picks[]` with `overall`, `name`, and `from` (the original owner as written). Only picks that name an original owner are listed.

## Processed data

### `playoffStats` in `data/processed/seasons/{season}.json` (new, optional)

Team slug → list of **PostseasonEntry**.

**PostseasonEntry** has the same fields and rules as `RosterEntry` for `id`, `name`, `pos`, `age`, `g`, `gs`, `mpg`, `pts`, `trb`, `ast`, `stl`, `blk`, `tov`, and `per`. It has no `joinedFrom`, `leftFor`, or `awards`.

Build checks:

- `g` ≥ 1, and `gs` is between 0 and `g`
- a player appears once per season
- for a season with a finished bracket, the teams match the bracket exactly
- for each of those teams, the sum of `gs` is 5 × its bracket games

### `data/processed/drafts.json` (new)

Player ID → **DraftRecord**, for players on any roster in the site's data.

| Shape | Fields |
|---|---|
| Drafted | `year`, `round`, `pick`, `team` (name at the time), `teamId` (the franchise's slug), `from?` (original owner's name at the time) |
| Undrafted | `undrafted: true` |
| Unknown | No entry |

Rules:

- `round` ≥ 1, `pick` ≥ 1, and `year` ≥ 1984
- `from` is present only when known and different from `team`
- `undrafted` only when every draft from 1984 to the player's first season was collected

## App model

### PlayerStint (extended)

| Field | Change |
|---|---|
| `player` | Now optional: absent when the player has only a postseason line for that season and team |
| `postseason` | New, optional `PostseasonEntry` |

At least one of the two is present. A season's stints keep their current order (latest team first). A stint with only a postseason line comes first within its season, because the postseason follows every regular season stint.

### Last chart season

One season name in `sessionStorage` under `lastChartSeason`.

- **Written** when a season's chart opens.
- **Read** when a player page opens. A missing, invalid, or unreadable value becomes the latest season.
- **Ends** with the browser tab.
