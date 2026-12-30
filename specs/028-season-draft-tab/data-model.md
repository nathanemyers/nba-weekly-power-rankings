# Data Model: Season Draft Tab

## Draft class

`data/processed/draft-classes/{year}.json`, one per completed season, where `year` is the year the season ended.

| Field | Type | Notes |
|---|---|---|
| `year` | integer | 2004 or later |
| `latestSeason` | string | Newest season on the site, such as `2026-27`; the right edge of every graph |
| `picks` | Selection[] | In draft order, at least one |

The left edge of every graph is the season starting in `year`.

## Selection

| Field | Type | Notes |
|---|---|---|
| `round` | integer | 1 or more |
| `pick` | integer | Position within the round, 1 or more |
| `name` | string | From the player's newest roster entry, else from the draft page |
| `team` | string | Drafting team's name at the time |
| `teamId` | team | Its franchise today, for the logo |
| `playerId` | string, optional | Missing if the source has no player page |
| `age` | integer, optional | Whole years on draft night; missing if the birth date is not known |
| `career` | Career, optional | Missing if the player never played |

`playerId` must be present when `career` is.

## Career

| Field | Type | Notes |
|---|---|---|
| `seasons` | CareerSeason[] | Regular seasons, oldest first |
| `teams` | team[] | Each team once, in the order first joined; includes postseason-only teams |
| `titles` | team[] | The team each championship was won with, oldest first; needs a postseason appearance |
| `retired` | integer, optional | Year the last season ended; missing means active |

Teams within one season follow the `joinedFrom` and `leftFor` chain. A postseason-only team comes last in its season.

## CareerSeason

| Field | Type | Notes |
|---|---|---|
| `season` | string | Such as `2015-16` |
| `g` | integer | Games, all teams |
| `mpg` | number | Minutes per game, all teams, 1 decimal |
| `per` | number or null | Weighted by minutes, 1 decimal |

`g` and `mpg` are kept so the app can apply its own `isRatable` rule. `isRatable` is loosened to accept anything with those two fields.

## Player status

| Status | Rule | Shown as |
|---|---|---|
| Never played | No `career` | "Has not played in the NBA" |
| Active | `career` without `retired` | "Active" |
| Retired | `career.retired` set | 2023 in the Retired column |

Status is recomputed on every build, so a returning player becomes active again.

## Build checks

`build:rankings` fails, naming the draft year and pick, if:
- a pick with a player has an unknown team (already enforced by `draftingTeam`);
- a class has no named picks;
- a player appears twice within one class.
