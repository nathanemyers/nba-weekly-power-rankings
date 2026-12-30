# Quickstart: Player Draft and Postseason History

How to check the feature end to end. See [data commands](contracts/data-commands.md) and the [page contract](contracts/player-history-page.md) for expected behavior.

## Collect and build the data

```bash
npm run scrape:rosters
```

Expect 23 seasons to be updated, 2 requests each (about 2.5 minutes).

```bash
npm run scrape:drafts
```

Expect 43 drafts (about 2 minutes) and a short list of original owners left out.

```bash
npm run build:rankings
```

Expect no check failures. Run both scrape commands again: neither should make a request.

Then confirm regular season data did not change. In `git diff --stat`, season files should change only by the added `playoffStats`.

Do not run `npm run build:summaries`. It is not part of this feature and costs money.

## Automated checks

```bash
npm run lint
```

```bash
npm test
```

```bash
npm run build
```

## Check in the browser

Run `npm run dev`, then:

| Step | Expect |
|---|---|
| Open 2015-16, select Golden State, open Stephen Curry from the roster | The table ends with the draft row: 2009, Golden State Warriors, "Drafted 1st Round 7th pick" |
| Look at his 2015-16 row | An indented "Playoffs" line below: 18 games, 34.1 minutes, 25.1 points |
| Look at his 2019-20 row | No "Playoffs" line |
| Click the 2015-16 "Playoffs" line | 2015-16 chart with only Golden State selected |
| Go back, search for another player, then press "Back to chart" | 2015-16 chart, Golden State still selected |
| Open Jaylen Brown | Boston Celtics with the Brooklyn Nets' pick |
| Open Luka Dončić | Drafted by the Atlanta Hawks |
| Open Kevin Durant | Drafted by the Seattle SuperSonics |
| Open Udonis Haslem | "Undrafted" |
| Open Tristan Thompson | 2022-23 shows a Lakers "Playoffs" line on its own |
| Find a postseason of under 10 games | Stats are colored, not gray |
| Open a player address in a new private window, press "Back to chart" | Latest season's chart |
| Narrow the window to 375 px and scroll the table sideways | Nothing overlaps; the "Playoffs" label stays visible |

Then run `npm run build` and `npm run preview`, and repeat the back button step under the site's sub-path.

## Compare with the source

For SC-003 and SC-005, compare at least 20 postseason lines and 20 draft lines with Basketball-Reference. Include traded players, draft-night trades, and relocated teams.
