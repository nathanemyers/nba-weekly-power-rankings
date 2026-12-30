# Contract: `.github/workflows/weekly-refresh.yml`

Changes the [spec 025 contract](../../025-current-season-weekly-scrape/contracts/weekly-refresh-workflow.md). Triggers, concurrency, permissions, checks, merge, and deploy stay the same.

| | New weeks found | Nothing new |
|---|---|---|
| Files committed | All of `data/` | `data/processed/last-updated.json` only |
| Commit and pull request title | `Refresh <season> power rankings (week <weeks>)` | `Record weekly refresh on <date>` |
| Pull request body | As now | Says no new rankings were found and only the date changed, with the run link |
| Checks, merge, deploy | As now | Same |

- With `changed=false`, the job stops with success and publishes nothing, as now.
- An open pull request from an earlier failed run is reused, and its title and body are replaced. The branch is rebuilt from `master`, so any week still missing there is collected again.
- The job still has no secrets beyond `GITHUB_TOKEN` and spends no API tokens.
