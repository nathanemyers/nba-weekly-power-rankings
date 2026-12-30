# Feature Specification: Switch the All-in-One Stat from PER to BPM

**Feature Branch**: `029-per-to-bpm`

**Created**: 2026-12-30

**Status**: Complete (closed out 2026-12-30)

**Input**: User description: "I want to explore switching from PER to VORP for my all in one stat." Revised the same day: "try BPM".

## Clarifications

### Session 2026-12-30

- Q: Which stat should be tried in place of PER? → A: Box Plus/Minus (BPM), not VORP. VORP is a season total, so it reads low early in a season and in the postseason. BPM is a rate, as PER is.
- Q: How should an unfinished season be colored? → No longer a question. BPM uses the same cutoffs all season.
- Q: What label should visitors see? → A: "+/-" in the table column, on the Draft tab, and wherever a short label is needed. The hover description and screen reader text say "Box Plus/Minus", because "+/-" usually means raw plus/minus, a different stat.
- Q: How should exploring lead to a change on the site? → A: Skip the comparison and switch directly. Story 1, FR-001 and SC-001 were not built. The decision is recorded in [comparison.md](./comparison.md).

## Background

The site uses Player Efficiency Rating (PER) as its one-number summary of a player in four places:

1. The last stat column of the roster table.
2. The same column of the player history table, on regular season and postseason lines.
3. The top player badges on the team history page.
4. The career graph on the Draft tab.

Box Plus/Minus (BPM) estimates how many points per 100 possessions a player adds compared with a league-average player. Zero is average, and most players are below it.

| | PER | BPM |
|---|---|---|
| What it measures | Box score production per minute | Estimated effect on the score per 100 possessions |
| League average | 15 | 0 |
| Typical regular in the collected data | 13.5 | -0.9 |
| Best seasons since 2003-04 | About 30 to 34 | About 12 to 14 |
| Negative values | Rare | More than half of players |

Findings from the data already collected (2003-04 to 2026-27):

- BPM is present for every line that has a PER. The only regular season lines without it are five players with 0 minutes, who have no PER either. No new collection is needed.
- Among players with enough playing time in completed seasons, the 25th, 75th and 90th percentiles are -2.6, 0.8 and 2.7.
- Those cutoffs also hold up in the unfinished 2026-27 season: about 11% of players would be purple, compared with 10% in completed seasons.
- About 32% of player lines would change color compared with PER.
- BPM rates some all-around wings and guards higher (Rashard Lewis, Nicolas Batum, Josh Hart), and some high-scoring or rebounding big men lower (Al Jefferson, Andre Drummond, Jonas Valančiūnas).
- The very best players mostly stay the same. In 2023-24, Nikola Jokić (13.2) passes Joel Embiid (11.6), who leads by PER.
- Tiny samples are extreme. Postseason values run from -135.9 to 88.8, all from players with a few minutes. PER has the same weakness.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Compare the two stats before committing (Priority: P1)

The site maintainer wants to see how BPM would change what the site says about players. They review a comparison of the two stats over real seasons and decide whether to switch.

**Why this priority**: The request is to explore. The comparison is useful even if the answer is to keep PER, and it settles the color cutoffs the switch needs.

**Independent Test**: Read the comparison without any change to the site, and confirm it is enough to record a decision to switch or keep PER.

**Acceptance Scenarios**:

1. **Given** the collected seasons, **When** the maintainer opens the comparison, **Then** it shows the top 10 qualifying players by each stat for at least three completed seasons and the current season.
2. **Given** the comparison, **When** the maintainer looks for disagreements, **Then** it lists the players whose color rating changes most in each direction, with games and minutes per game.
3. **Given** the comparison, **When** the maintainer reviews the proposed BPM cutoffs, **Then** it shows the share of players in each color for completed seasons and for the current season.
4. **Given** the maintainer has reviewed it, **When** they decide, **Then** the decision and reason are recorded in this feature's documents.

---

### User Story 2 - See BPM in player tables and badges (Priority: P2)

A visitor reading a roster, a player's history, or a team's top players sees BPM where PER was, colored by how good it is.

**Why this priority**: These are the places where most visitors meet the stat.

**Independent Test**: Open Golden State's 2015-16 roster and confirm Stephen Curry shows a BPM of 11.9 in purple, with no PER column. Confirm the same value on his history page and his team history badge.

**Acceptance Scenarios**:

1. **Given** a roster or player history table, **When** it is shown, **Then** the last stat column is labeled "+/-", described in full as "Box Plus/Minus", and shows one decimal.
2. **Given** a player with a negative BPM, **When** their line is shown, **Then** the value has a minus sign and is colored by the cutoffs, so a value slightly below 0 is yellow, not red.
3. **Given** a team's top player badges, **When** they are shown, **Then** each shows the player's BPM with that team, and screen readers announce it as Box Plus/Minus.
4. **Given** a player traded during a season, **When** either team's roster is shown, **Then** it shows the BPM from their time with that team.
5. **Given** a postseason line, **When** it is shown, **Then** its BPM is colored and has an up or down chevron against the regular season, as PER does today.
6. **Given** the season in progress, **When** a roster is shown, **Then** BPM is colored with the same cutoffs as in completed seasons.

---

### User Story 3 - See BPM in draft class career graphs (Priority: P3)

A visitor on the Draft tab compares careers using small graphs of BPM by season.

**Why this priority**: It completes the switch, so the site does not use two different all-in-one stats, but it reaches fewer visitors than the tables.

**Independent Test**: In the 2009 class, confirm Stephen Curry's text equivalent gives the same best season and value as the highest qualifying BPM on his history page.

**Acceptance Scenarios**:

1. **Given** two players in one draft class, **When** their graphs are compared, **Then** both use the same BPM scale and the same span of seasons.
2. **Given** a season split between teams, **When** it is graphed, **Then** its point is the average of the player's BPM with each team, weighted by minutes.
3. **Given** a season with a negative BPM, **When** it is graphed, **Then** its point is visibly lower than a season at 0.
4. **Given** a graph, **When** a screen reader reaches it, **Then** it announces Box Plus/Minus, the span of seasons, and the best qualifying season.

### Edge Cases

- **Missing value**: The tables and badges show a dash, and the graph leaves a gap, as they do for PER.
- **Rounds to zero**: A value of zero is shown as "0.0", never "-0.0".
- **Small samples**: Regular season lines under 10 games or 10 minutes per game stay gray, as for every other rated stat.
- **Extreme postseason values**: A player with a few postseason minutes can show a value such as 88.8 in purple. This follows the site's existing rule that postseason lines are always colored. Games and minutes on the same line show how small the sample is.
- **Values beyond the graph's scale**: They are drawn at its edge.
- **The decision is to keep PER**: Stories 2 and 3 are not built, and the site is unchanged.

## Requirements *(mandatory)*

### Functional Requirements

**Comparison and decision**

- **FR-001**: The feature MUST produce a comparison of PER and BPM containing the season leaders, largest rating changes and color shares described in Story 1.
- **FR-002**: The maintainer MUST record a decision to switch or keep PER, based on the comparison, before anything visitors see is changed.

**Showing BPM**

- **FR-003**: BPM MUST replace PER in the roster table, player history table, top player badges, and draft career graphs. After the switch, no page, tooltip, key, or screen reader text may mention PER.
- **FR-004**: BPM MUST be shown to one decimal, with a minus sign for negative values and no plus sign for positive ones.
- **FR-005**: Each line for a player and team MUST show the BPM from their time with that team only.
- **FR-006**: The table column's description MUST give the full name and say that 0 is league average, because most values are negative.
- **FR-007**: Player order in rosters and the choice of players for the badges MUST NOT change. Both are based on minutes.
- **FR-015**: The visible label for BPM MUST be "+/-". Hover descriptions and screen reader text MUST use the full name "Box Plus/Minus", and the Draft tab's key line MUST show both.

**Color ratings**

- **FR-008**: BPM MUST have low, high, and elite cutoffs at about the 25th, 75th, and 90th percentiles of qualifying player lines in completed seasons, the same method as the other rated stats, so the color key stays accurate.
- **FR-009**: The same cutoffs MUST apply to completed seasons, the season in progress, and postseason lines.
- **FR-010**: The existing rules for small samples, postseason coloring, and postseason chevrons MUST apply to BPM exactly as they do to PER.

**Draft career graphs**

- **FR-011**: Graphs MUST show regular season BPM on one scale shared by every player in every class, including negative values, with the color bands from FR-008.
- **FR-012**: A season split between teams MUST be graphed as the average of the player's BPM with each team, weighted by minutes.

**Data**

- **FR-013**: BPM MUST come from the data already collected, for every season the site shows, and MUST match the source's published values.
- **FR-014**: The regular data refresh MUST keep BPM up to date for the season in progress with no added manual steps.

### Key Entities

- **Player season line**: A player's regular season or postseason with one team. It has BPM as its all-in-one stat in place of PER.
- **Career season**: One season in a drafted player's career graph, combining all teams played for. Its BPM is an average weighted by minutes.
- **Rating cutoffs**: The low, high, and elite values that decide a stat's color. BPM gets its own set.
- **Comparison**: The evidence for the decision: season leaders, largest rating changes, color shares, and the recorded outcome.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The maintainer can reach and record a decision from the comparison alone in under 15 minutes.
- **SC-002**: Every player line from 2003-04 onward has a BPM that matches the source, except lines where the source has none, which show a dash.
- **SC-003**: After the switch, a check of every page type finds no remaining mention of PER.
- **SC-004**: Across completed seasons, the share of qualifying players in each BPM color is within 3 percentage points of the color key (25%, 50%, 15%, 10%).
- **SC-005**: For any player and season with one team, the roster, player history, badge, and draft graph text agree on the BPM value wherever they show it.
- **SC-006**: All other stats, their colors, and the order of players are the same before and after the switch.

## Assumptions

- "All-in-one stat" means PER in the four places listed in Background. The site has no other.
- The switch is a replacement. Visitors do not get a setting to choose between the stats.
- BPM is used as the source publishes it. The site does not calculate its own version.
- VORP, the separate offensive and defensive parts of BPM, and sorting by BPM are out of scope.
- The change needs no server and no requests to other sites while a visitor uses the site, in line with the project constitution.
- The percentages in Background are exploratory. Final cutoffs are set during planning.
