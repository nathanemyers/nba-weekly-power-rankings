# Quickstart: Season Draft Tab

How to check the feature end to end. See the [data contract](contracts/draft-class-data.md) and the [tab contract](contracts/draft-tab-ui.md) for expected behavior.

## Build the data

```bash
npm run build:rankings
```

Expect 23 class files, 2004 to 2026, each under 100 KB. `git status` should show no changes to `data/processed/seasons/` or `data/processed/drafts.json`. Run it again: nothing should change.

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

The tests over committed data should confirm that:
- every completed season has a class;
- every named pick in the saved drafts from 2004 on is listed;
- title counts equal those worked out from `getPlayerHistory` for every listed player.

## Check in the browser

Run `npm run dev`, then:

| Step | Expect |
|---|---|
| Open 2008-09 with the network panel open | No draft class file is requested |
| Choose Draft | "2009 NBA Draft", 60 picks, one file requested |
| Look at Stephen Curry | 7th, Golden State Warriors, Warriors logo only, Active, four Warriors logos under Titles |
| Look at Blake Griffin | Clippers, Pistons, Nets, Celtics logos in that order, 2023, no titles |
| Look at Ty Lawson | Drafted by the Minnesota Timberwolves; no Timberwolves logo among his teams; Wizards logo last; 2018 |
| Look at Terrence Williams | Drafted by the New Jersey Nets |
| Look at Sergio Llull | "Has not played in the NBA", no link |
| Compare Curry's graph with Hasheem Thabeet's | Thabeet's stops at 2013-14, on the same scale |
| Choose Stephen Curry | His history page opens |
| Select a team on the chart, then return to Draft | Same list |
| Open 2024-25 | 59 picks; the forfeited one is missing |
| Open 2025-26 | 2026 class, with nobody shown as retired |
| Open 2026-27 | Draft tab disabled |
| Set the window to 375 px and open 2008-09's Draft tab | Tabs fit, and the table scrolls inside its card with the Player column fixed |
| Open a team's history page | Ranking minimaps look unchanged |

Then run `npm run build` and `npm run preview`, and open a Draft tab under the site's sub-path.

## Compare with the source

For SC-003, compare at least 20 players with Basketball-Reference. Include draft-night trades, relocated teams, and players who never played.
