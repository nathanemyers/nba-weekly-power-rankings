This is an interactive chart of the Weekly NBA Power Rankings

# [See it in action!](https://nathanemyers.github.io/nba-weekly-power-rankings/)

## Setup

To run locally:

```bash
npm install
npm run dev
```

`npm run build` screenshots each season and team page for its link preview, so it needs Google Chrome installed.

## Styling

The site is styled with Tailwind CSS and shadcn/ui, and every color is defined in `src/index.css`. See [docs/styling.md](docs/styling.md) for how to change the look or add a component.

## Refreshing data

After new weekly articles have been scraped into `data/raw/nba/`:

```bash
npm run build:summaries
npm run build:rankings
```

`build:summaries` writes one AI-generated summary per team per season to `data/processed/summaries/`, using the Anthropic API. It needs `ANTHROPIC_API_KEY` in the environment; `SUMMARY_MODEL` overrides the model (default `claude-sonnet-5-5`). Seasons that already have a champion in `data/raw/basketball-reference/playoffs.json` are generated once and never rewritten; the active season is regenerated only for teams whose weekly write-ups changed. Add `--dry-run` to see what would be generated without calling the API, or `--season 2024-25` to limit the run.

`build:rankings` then rebuilds the app data under `data/processed/seasons/`, including the summaries. It also writes `data/processed/draft-classes/`, one file per draft with a career summary of every player picked, for the Draft tab. Neither step runs during deploy, so commit the results.

Raw data lives in one folder per source. `npm run scrape:powerRankings` fills `data/raw/nba/` from NBA.com, `npm run scrape:playoffs` fills `data/raw/basketball-reference/`, and `npm run scrape:espnPowerRankings` fills `data/raw/espn/` with ESPN's 2003-04 to 2015-16 rankings. `scrape:playoffs` also stores each series' score, which the playoff series badges show, and re-fetches any saved season that doesn't have scores yet. `npm run scrape:rosters` fills `data/raw/basketball-reference/rosters/` with each season's player stats, regular season and postseason, and head coaches; it skips saved seasons, except to add postseason stats once `scrape:playoffs` has saved a finished bracket, `-- --season 2025-26` re-fetches one season, and `-- --force` re-fetches all of them. `npm run scrape:drafts` fills `data/raw/basketball-reference/drafts/` with every draft since 1984, and `data/raw/wikipedia/` with which team each traded pick first belonged to; it skips saved drafts, and `-- --year 2026` re-fetches one. `npm run scrape:birthdates` fills `data/raw/basketball-reference/birthdates.json` for every player drafted since 2004, so the Draft tab can show their age on draft night; it skips saved players.

After a postseason ends, run `npm run scrape:playoffs`, then `npm run scrape:rosters -- --season <season>`, then `npm run build:rankings`. The build fails if any playoff game is missing from the player stats.

A finished season's Draft tab needs both its playoff results and the draft held after it. The weekly refresh collects that draft only once the next season's rankings start. To show it sooner, run `npm run scrape:drafts -- --year <year>` and `npm run scrape:birthdates` before `build:rankings`, and add the draft's date to `scripts/storylines/draft-dates.json`.

Original draft pick owners come from Wikipedia's "NBA draft" articles, by their contributors, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). `draft-pick-origins.json` records the revision used for each year.

### Weekly refresh

The **Weekly refresh** workflow (`.github/workflows/weekly-refresh.yml`) keeps the current season up to date. It runs every Tuesday and Friday at 15:00 UTC, and you can start it by hand under Actions → Weekly refresh → Run workflow.

- **What it updates**: new weekly rankings from NBA.com, the current season's rosters and coaches, a new season's draft and its players' birth dates, the app data under `data/processed/seasons/`, and the run's date in `data/processed/last-updated.json`, which the site shows under its title. If there is no new week, it publishes only the date.
- **How it publishes**: it opens a pull request from `data/weekly-refresh`. Once lint, tests, and the build pass, it merges the pull request and starts a deploy. If a check fails, the pull request stays open with a link to the run.
- **What it never does**: AI summaries, storylines, and playoff results are still updated by hand.

If NBA.com or Basketball-Reference blocks GitHub's runners, run the same refresh locally with `npm run refresh:current` and open the pull request yourself.

GitHub may turn off the schedule after 60 days without repository activity, which can happen in the offseason. Turn it back on under Actions → Weekly refresh.

## Storylines

Completed seasons can have curated storylines: links to articles about each team's season, plus featured league-wide storylines that show in the Storylines tab. They are gathered with the `season-storylines` Claude Code skill, which the maintainer runs by hand (never in CI):

```text
/season-storylines 2024-25 discover   # search approved sources, save candidates
/season-storylines 2024-25 review     # include or exclude candidates in batches
/season-storylines 2024-25 finalize   # write the static list and rebuild the season
```

Instead of the skill's `review` phase, you can review candidates with the internal review tool, which is separate from the site and never built or deployed: run `npm run review:storylines` and open `http://127.0.0.1:5180`. It shows per-team coverage (playoff teams missing a playoff storyline are outlined in red), and lets you include or exclude each candidate, mark season storylines, and edit teams, kind, title, and event date. Save writes the raw file and shows `check:storylines` failures. The tool lives in `tools/storyline-review/`. Selecting a team or the Season tile shows a **Find more** button, which runs the skill's `more` phase headless through the `claude` CLI (it uses whatever that CLI is signed in with, normally your Claude subscription, and is capped per run) and adds what it finds as pending candidates.

Candidates live in `data/raw/storylines/<season>.json` and the finalized list in `data/processed/storylines/<season>.json`, which `build:rankings` merges into the season file. `npm run check:storylines -- <season>` checks candidates against the approved sources in `scripts/storylines/sources.json`, the season's draft-to-draft window in `scripts/storylines/draft-dates.json`, and the team rules; with `--finalize` it also requires a playoff storyline for every playoff team and refuses to overwrite a finalized season unless `--revise` is passed.
