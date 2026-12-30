# Research: Last Updated Header

## R1. Where the date comes from

- **Decision**: The refresh command writes the date to `data/processed/last-updated.json`, which is committed and bundled into the site.
- **Rationale**: It moves only when the job runs, so unrelated site changes cannot move it (FR-007). It needs no runtime request (constitution II).
- **Alternatives considered**:
  - *Build or deploy time*: every deploy would move the date, which breaks FR-007.
  - *Git history of `data/`*: hand edits to data would move it, and CI checkouts are shallow.
  - *Asking GitHub's API from the browser*: the constitution forbids runtime third-party calls.
  - *A field in `data/processed/seasons/index.ts`*: `build:rankings` regenerates that file, including when the maintainer runs it by hand.

## R2. Publishing runs that find nothing new

- **Decision**: Send them through the existing branch, pull request, checks, merge, and deploy steps.
- **Rationale**: `master` accepts changes only through a pull request, and one path is easier to maintain than two. The earlier full run took about 2.5 minutes, so the 1-hour target in SC-002 is comfortable.
- **Cost**: About two merged pull requests and deploys a week, including in the offseason. The job itself spends no API tokens.
- **Checked on pull request 43**: opening it did create CI and Claude Code Review runs, contrary to the spec 025 plan's note that `GITHUB_TOKEN` events trigger nothing. Both had zero jobs and were marked failed one second after the merge, so no review ran and no tokens were spent. The likely cause is GitHub holding workflows on bot pull requests for approval. Expect two such red entries per published run. They don't block the merge, because the refresh job runs its own checks. Don't approve a held review run, since that would start a paid review.
- **Alternatives considered**: Pushing straight to `master` (blocked by the ruleset and spec 025 FR-016); deploying without a commit (the next ordinary deploy would bring the old date back).

## R3. Keeping date-only runs to the date

- **Decision**: With no new ranked week, the workflow commits only `last-updated.json`. With new weeks, it commits all of `data/`, as now.
- **Rationale**: The scraper can save an article that is not a ranked week, such as an offseason piece. Today that is thrown away when no week is new. Committing all of `data/` would publish it and break FR-010.
- **Consequence**: Such an article is fetched again on each run until the next ranked week, which is how the job already behaves.

## R4. A second run on the same day

- **Decision**: The command reports `changed=false` when there are no new weeks and the saved date is already today's.
- **Rationale**: The file would be identical, so `git commit` would fail with nothing to commit and a healthy run would show as failed. The live date is already right.

## R5. Which calendar date

- **Decision**: Save the US Eastern date as `YYYY-MM-DD`, using Node's built-in `Intl.DateTimeFormat` with `America/New_York`. Display it with the time zone fixed to UTC.
- **Rationale**: Saving a plain date means every visitor sees the same day (FR-005). Formatting it as UTC stops the browser's time zone from shifting it. `StorylineList` already formats dates this way.
- **Checked**: On Node 22, `2026-12-30T00:19:36Z` gives `2026-12-29`, and the display format gives "December 11, 2026" for `2026-12-11`.
- **Alternatives considered**: Saving a full timestamp (the spec rules out showing a time, and it would need converting for each visitor).

## R6. Missing or invalid date

- **Decision**: Parse the file with Zod's `z.iso.date()`. On failure, log to the console and return `undefined`, and the component renders nothing.
- **Rationale**: Matches how the season index handles bad entries, and meets FR-008. `z.iso.date()` also rejects impossible dates such as `2026-02-30`.
- **Limit**: If the whole file is deleted, the build fails instead of hiding the line. The checks catch that before a deploy, so the live site is unaffected.

## R7. Placement and markup

- **Decision**: A `<p>` with a `<time>` element, directly after the `<h1>` in the `ChartView` header, in small muted text.
- **Rationale**: The header is outside the loading boundary, so the line shows with the title and stays put when the season changes. A paragraph is not announced as a heading (FR-009).

## R8. Starting value

- **Decision**: Commit the file with the Eastern date of the latest successful refresh run at the time of merging. As of 2026-12-30 that is `2026-12-29`, the only run so far.
- **Rationale**: The line is correct from the first release. The next scheduled run is Friday, January 1, 2027, so recheck if the feature merges after that.
