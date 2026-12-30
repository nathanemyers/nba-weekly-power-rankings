# Feature Specification: Last Updated Header

**Feature Branch**: `026-last-updated-header`

**Created**: 2026-12-30

**Status**: Draft

**Input**: User description: "add a small header just under the main title that shows when the weekly update last run."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See when the site was last updated (Priority: P1)

A fan opens the site and sees a small line directly under the "NBA Weekly Power Rankings" title giving the date the weekly update last ran successfully. They can tell at a glance that the site is being kept up to date.

**Why this priority**: This is the whole request. The rankings now refresh on their own, but nothing on the site says when that last happened.

**Independent Test**: Open the main page and confirm the date under the title matches the date of the last successful weekly update run.

**Acceptance Scenarios**:

1. **Given** the last weekly update was on December 30, 2026, **When** a visitor opens the main page, **Then** a small line directly under the title reads "Last updated: December 30, 2026".
2. **Given** a visitor is viewing a past season, **When** they look under the title, **Then** the same date shows, because it describes the site's data as a whole.
3. **Given** a visitor is on a phone-sized screen, **When** the page loads, **Then** the line is readable under the title and does not overlap other controls or cause sideways scrolling.

---

### User Story 2 - The date stays correct on its own (Priority: P2)

The maintainer does nothing to keep the date right. Every successful run moves the date forward, even when it finds no new rankings.

**Why this priority**: A date that needs manual upkeep would soon be wrong, which is worse than no date.

**Independent Test**: Run the weekly update, let it publish, and confirm the date moves. Then publish an unrelated site change and confirm the date does not move.

**Acceptance Scenarios**:

1. **Given** a weekly update adds a new ranked week, **When** its results go live, **Then** the line shows the date of that update with no manual step.
2. **Given** a weekly update finds no new rankings, **When** the run finishes successfully, **Then** the line on the live site moves to the date of that run, and the rankings, rosters, and coaches stay as they were.
3. **Given** a weekly update fails or its checks do not pass, **When** a visitor opens the site, **Then** the line still shows the date of the last successful update.
4. **Given** the maintainer publishes a change unrelated to the weekly update, such as a styling fix, **When** it goes live, **Then** the date does not change.

---

### Edge Cases

- **Update finds no new rankings**: The date still moves, because the run succeeded. No other data changes.
- **Date missing or unreadable**: The line is left out, and the rest of the page works as usual. No placeholder or error text shows.
- **Visitor in another time zone**: Everyone sees the same calendar date, whatever their time zone.
- **Offseason**: The date keeps moving while the update keeps running, even though no new rankings appear. If the schedule is turned off, the date stops, which is accurate.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The main page MUST show a line directly under the "NBA Weekly Power Rankings" title with the date of the last successful weekly update run.
- **FR-002**: The line MUST be visibly smaller and less prominent than the title.
- **FR-003**: Every successful run of the weekly update MUST count, including runs that find no new rankings. A run is successful when it checks for new rankings without error and everything it needs to publish passes its checks.
- **FR-004**: The line MUST read "Last updated:" followed by the full month name, day, and four-digit year, for example "Last updated: December 11, 2026". It MUST NOT show a time of day.
- **FR-005**: The date MUST be the same for every visitor and on every season's view.
- **FR-006**: The date MUST advance with no manual step after every successful run, whether it ran on schedule or was started by hand.
- **FR-007**: A failed update, or a site change unrelated to the weekly update, MUST NOT change the date.
- **FR-008**: If the date is missing or invalid, the page MUST leave out the line and otherwise work normally.
- **FR-009**: The line MUST be readable by screen readers as ordinary text and MUST NOT be announced as a second page title.
- **FR-010**: A run that finds no new rankings MUST publish the new date and MUST NOT change any other data.

### Key Entities

- **Last update date**: The single calendar date the weekly update last ran successfully. It applies to the whole site, not to one season.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A visitor can say when the site was last updated within 5 seconds of opening the main page, without clicking or scrolling.
- **SC-002**: Over 4 consecutive successful runs, including at least one that finds no new rankings, the live site shows the date of the latest run within 1 hour of it finishing, with no manual edits.
- **SC-003**: Publishing an unrelated site change leaves the date unchanged every time.
- **SC-004**: The line is fully readable, with no overlap or sideways scrolling, at screen widths from 320 pixels up.

## Assumptions

- "Main title" means the "NBA Weekly Power Rankings" title on the season chart page. The team and player history pages have their own titles and do not get the line.
- "Header" means a small line of supporting text, not a new banner or section.
- A date is enough. The time of day is not shown.
- The date is the calendar date in US Eastern time, the NBA's home time zone.
- The date is saved with the site's data when the update runs. The site does not look it up from another service when a visitor loads the page, in line with the constitution.
- The first release shows the date of the most recent successful run at that time, rather than waiting for the next one.
- Decided 2026-12-30: every successful run moves the date, not only runs that add new rankings. This replaces the rule in spec 025 (FR-013 and SC-005) that a run with nothing new changes no files and opens no pull request. Such a run now publishes the date and nothing else.
- The rest of spec 025 still applies, including that updates reach the main branch only through a pull request that merges itself once its checks pass.
