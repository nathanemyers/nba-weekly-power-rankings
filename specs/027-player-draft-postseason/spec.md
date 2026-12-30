# Feature Specification: Player Draft and Postseason History

**Feature Branch**: `027-player-draft-postseason`

**Created**: 2026-12-30

**Status**: Draft

**Input**: User description: "update the player history page to add a button to navigate back to the main chart on the upper left. Add information about what position (1st first round, 10th second round, etc) a player was drafted, by what team, and if possible which teams pick was used. For players that participated in the post season in a given year, add a line with their post season averages slightly indented under the regular season year."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Compare postseason and regular season numbers (Priority: P1)

A visitor on a player's history page wants to see how the player performed in the playoffs. Under each regular season row where the player also played in the postseason, a slightly indented line shows their postseason averages in the same stat columns.

**Why this priority**: It adds the most new information to the page and answers a question the site can't answer today.

**Independent Test**: Open Stephen Curry's history and confirm an indented postseason line appears under 2015-16, and that no such line appears under 2019-20, when Golden State missed the playoffs.

**Acceptance Scenarios**:

1. **Given** a season in which the player appeared in at least one postseason game, **When** the history table is shown, **Then** a line in muted text labeled with the year the playoffs were played (2022 for 2021-22) appears directly under that season's regular season row with the player's postseason games, minutes per game, and other averages.
2. **Given** a season in which the player appeared in no postseason games, **When** the history table is shown, **Then** no postseason line appears for that season, even if the team made the playoffs.
3. **Given** a player who played for two or more teams in a season, **When** they also played in the postseason, **Then** the postseason line appears only under the row for the team they played with in the postseason.
4. **Given** a postseason line, **When** the visitor clicks it or presses Enter while it is focused, **Then** the main chart opens for that season with that team selected, the same as the regular season row above it.
5. **Given** a postseason of only a few games or minutes, **When** its line is shown, **Then** its stats are color coded and not grayed out.

---

### User Story 2 - Return to the main chart (Priority: P1)

A visitor who has finished with a player's history wants to go back to the main chart. A button at the upper left of the page takes them there.

**Why this priority**: The page currently has no visible way back to the chart without choosing a table row, so visitors can feel stuck.

**Independent Test**: From the 2015-16 chart, open a player from the roster, press the button at the upper left, and confirm the 2015-16 chart opens.

**Acceptance Scenarios**:

1. **Given** the player history page, **When** it is shown, **Then** a button labeled as going back to the chart is at the upper left, above the player's name.
2. **Given** a visitor who came from a season's chart, **When** they press the button, **Then** that season's chart opens with their selected teams unchanged.
3. **Given** a visitor who came from a season's chart and then used the search to open other players, **When** they press the button, **Then** that same season's chart opens.
4. **Given** a visitor who opened the page from a shared link, **When** they press the button, **Then** the most recent season's chart opens.

---

### User Story 3 - See how a player entered the league (Priority: P2)

A visitor wants to know where a player was drafted. The last row of the history table shows the draft year, the pick within its round, the team that made the pick and, where known, the team the pick originally belonged to.

**Why this priority**: It is useful context, but the page's main purpose is season-by-season performance.

**Independent Test**: Open Stephen Curry's history and confirm it says he was picked 7th in the first round of the 2009 draft by the Golden State Warriors. Open Udonis Haslem's and confirm it says he was undrafted.

**Acceptance Scenarios**:

1. **Given** a drafted player, **When** their page is shown, **Then** it states the draft year, position within the round, round, and drafting team, for example "2009 | Golden State Warriors | Drafted 1st Round 7th pick".
2. **Given** a player taken with a pick that originally belonged to another team, **When** that original team is known, **Then** the page also names it, for example Jaylen Brown, taken 3rd in 2016 by the Boston Celtics with the Brooklyn Nets' pick.
3. **Given** a player taken with the drafting team's own pick, or whose pick's original team is not known, **When** their page is shown, **Then** no original team is mentioned.
4. **Given** a player whose rights were traded after the pick, **When** their page is shown, **Then** the drafting team is the team that made the selection, for example the Atlanta Hawks for Luka Dončić.
5. **Given** a player who went undrafted, **When** their page is shown, **Then** it says "Undrafted".

### Edge Cases

- A player whose draft information is missing shows no draft line. They are not described as undrafted.
- A player drafted before the site's earliest season (2003-04) still shows draft information.
- A drafting team that has since moved or been renamed is shown under its name at the time of the draft, for example the Seattle SuperSonics for Kevin Durant.
- A season whose postseason has not started shows no postseason line. The season in progress may be in this state.
- A player who appeared in the postseason for a team without playing a regular season game for it still gets a postseason line, placed in season order and showing its own season and team.
- A postseason stat that is unavailable shows a dash, as in regular season rows.
- An unknown player address keeps the existing "player not found" message and way back.
- On a phone-width screen, the button, search box, and draft information fit without overlapping, and the postseason label stays visible while the table scrolls sideways.

## Requirements *(mandatory)*

### Functional Requirements

**Back to the chart**

- **FR-001**: The player history page MUST show a button at its upper left, above the player's name, that opens the main chart.
- **FR-002**: The button MUST open the season chart the visitor most recently viewed during the visit, or the most recent season if they have not viewed one.
- **FR-003**: Using the button MUST leave the visitor's selected teams unchanged.
- **FR-004**: The button MUST be usable by keyboard and have a name that tells screen reader users where it goes.

**Draft information**

- **FR-005**: The page MUST show a drafted player's draft year, drafting team, round, and position within the round, in that order, in the last row of the history table.
- **FR-006**: The drafting team MUST be the team that made the selection, named as it was at the time of the draft.
- **FR-007**: The page MUST name the team the pick originally belonged to when it is known and differs from the drafting team, and MUST NOT mention it otherwise.
- **FR-008**: The page MUST show "Undrafted" for a player confirmed to have gone undrafted.
- **FR-009**: The page MUST omit draft information for a player whose draft history is not known.

**Postseason lines**

- **FR-010**: The history table MUST show one postseason line for each season in which the player appeared in at least one postseason game.
- **FR-011**: A postseason line MUST appear directly under the regular season row for the same season and team, have its label in muted text, and be labeled with the year the playoffs were played (2022 for 2021-22).
- **FR-012**: A postseason line MUST show the player's postseason values in the same stat columns, with the same units and precision, as regular season rows. This MUST include games played and minutes per game, so visitors can judge how large the sample is.
- **FR-013**: Postseason lines MUST use the same color thresholds as regular season rows, and MUST be color coded however few games or minutes the player had. The small-sample graying rule MUST apply only to regular season rows, and the color key's description MUST say so.
- **FR-014**: The team's playoff finish MUST be shown in the Team column of the postseason line. Award badges MUST stay on the regular season row and MUST NOT be repeated on the postseason line.
- **FR-015**: Activating a postseason line by click or Enter MUST do the same thing as activating the regular season row for that season and team, with the same hover highlight and pointer.
- **FR-017**: Minutes, points, rebounds, assists, steals, blocks, and PER on a postseason line MUST each show a small green up chevron when higher, or a red down chevron when lower, than on the regular season row above it. Equal or missing values, and lines with no regular season row, MUST show none.
- **FR-016**: Regular season rows MUST keep their current values, order, and behavior.

### Key Entities

- **Draft record**: How a player entered the league: drafted, undrafted, or unknown. When drafted, it has the year, round, position within the round, drafting team, and, where known, the team the pick originally belonged to. Each player has at most one.
- **Postseason stint**: A player's postseason with one team in one season, with the same stats as a regular season stint. A player has at most one per season.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Visitors can return from any player's page to the main chart in one action, without scrolling when the page first opens.
- **SC-002**: Every season in the site's data in which a player appeared in the postseason shows exactly one postseason line, and no other season shows one.
- **SC-003**: Postseason games and averages match the published source for 100% of a sample of at least 20 player seasons that includes traded players.
- **SC-004**: At least 99% of players in the site's data show either a draft position or "Undrafted".
- **SC-005**: Draft year, round, position, and drafting team match the published source for 100% of a sample of at least 20 players that includes draft-night trades and relocated teams.
- **SC-006**: No player is shown with an original pick owner that the source does not support.

## Assumptions

- Position is counted within the round, as in the user's examples. The overall pick number is not shown.
- "Which team's pick was used" means the team the pick originally belonged to before any trades. Teams that held it in between are not shown.
- Original pick ownership is best effort, as the user said "if possible". The feature is complete without it for players where no reliable source is found.
- Postseason colors compare against the existing regular season thresholds. No separate postseason thresholds are created.
- Play-in games are not part of the postseason, matching how the league records statistics.
- Postseason lines cover the same seasons as the rest of the page (2003-04 onward).
- The site does not have postseason player stats or draft records today. Both must be collected ahead of time and shipped with the site, following the project's existing data collection rules.
- Postseason lines and draft information appear only on the player history page. The roster pane, awards pane, and team history page are unchanged.
- This replaces the assumption in spec 020 that player history covers regular season stats only.
