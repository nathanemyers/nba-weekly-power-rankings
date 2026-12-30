# Feature Specification: Season Draft Tab

**Feature Branch**: `028-season-draft-tab`

**Created**: 2026-12-30

**Status**: Complete (closed out 2026-12-30)

**Input**: User description: "i want to add an information pane / page for each year's draft. List all the players in the draft, who drafted them, and construct a minimap PER graph similar to what we use for a team's power ranking minimap. I also want to record what year they retired, their post season awards represented by emojis, and icons for each team they played for. Top level post season awards should also be shown. The pane should be a new tab on completed seasons, and associated with the year immediately preceding the draft."

## Clarifications

### Session 2026-12-30

- Q: What should the "post season awards" emojis and the "top level" awards be? → A: Emojis cover championships and lost Finals only, using the site's existing playoff emojis. Top career awards (MVP, All-NBA, All-Star and so on) appear as the site's existing text badges.

### Revision after first build, 2026-12-30

- The list is a table with columns for pick, player, age, PER, teams, years, retired, and titles. Lost Finals and award badges were removed, replacing the answer above. The Titles column shows the logo of the team each championship was won with, one per title, and is blank for none.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse a season's draft class (Priority: P1)

A visitor looking at a completed season opens a Draft tab beside the existing tabs. It lists every player taken in the draft held right after that season, in pick order, with the team that drafted each one.

**Why this priority**: The list is the base that everything else in this feature is added to, and it is useful alone.

**Independent Test**: Open the 2008-09 season, choose the Draft tab, and confirm it lists all 60 picks of the 2009 draft, starting with Blake Griffin to the Los Angeles Clippers and including Stephen Curry at 7th to the Golden State Warriors.

**Acceptance Scenarios**:

1. **Given** a completed season, **When** the visitor opens the Draft tab, **Then** the pane names the draft year and lists every player selected that year, grouped by round in pick order, each with pick number, name, and drafting team.
2. **Given** the season in progress, **When** the tabs are shown, **Then** the Draft tab is unavailable, in the same way as other tabs with nothing to show.
3. **Given** a listed player who has played in the NBA, **When** the visitor chooses their name, **Then** that player's history page opens.
4. **Given** a visitor with one or more teams selected on the chart, **When** they open the Draft tab, **Then** the full draft class is still listed.

---

### User Story 2 - Compare how careers developed (Priority: P1)

A visitor wants to see at a glance who became a star, who faded, and who never made it. Each player's row has a small graph of their PER by season, in the style of the team ranking minimap.

**Why this priority**: It turns a list of names into a picture of how the class turned out.

**Independent Test**: In the 2009 class, compare Stephen Curry's graph with Hasheem Thabeet's. Curry's runs to the current season, Thabeet's stops at 2013-14, and the same height and horizontal position mean the same PER and season in both.

**Acceptance Scenarios**:

1. **Given** a player with two or more NBA seasons, **When** their row is shown, **Then** it has a line graph with one point for each season played, colored by how good the PER was.
2. **Given** two players in the same class, **When** their graphs are compared, **Then** both use the same PER scale and the same span of seasons.
3. **Given** a player who missed a full season between two others, **When** their graph is shown, **Then** the line has a gap at that season.
4. **Given** a player with a single NBA season, **When** their graph is shown, **Then** it shows a visible point.
5. **Given** a player who has never played in the NBA, **When** their row is shown, **Then** it says so in place of a graph.

---

### User Story 3 - See what each player achieved (Priority: P2)

A visitor wants to know which players in the class won titles. Each row shows the logo of the team each championship was won with.

**Why this priority**: It adds meaning to the class but depends on the list being there.

**Independent Test**: In the 2009 class, confirm Stephen Curry shows four Warriors logos and Blake Griffin shows none.

**Acceptance Scenarios**:

1. **Given** a player who has played in the NBA, **When** their row is shown, **Then** the Titles column shows one team logo per championship won, oldest first, or is blank if there are none.

---

### User Story 4 - See where each player went and when they finished (Priority: P2)

A visitor wants to follow each player's path through the league. Each row shows an icon for every team the player played for and the year they retired.

**Why this priority**: It completes the career summary but is less central than performance and achievements.

**Independent Test**: In the 2009 class, confirm Blake Griffin shows the Clippers, Pistons, Nets, and Celtics in that order and a retirement year of 2023, and that Stephen Curry shows only the Warriors and no retirement year.

**Acceptance Scenarios**:

1. **Given** a player who has played in the NBA, **When** their row is shown, **Then** it has one icon for each team they played for, in the order they first joined.
2. **Given** a player who returned to a former team, **When** their row is shown, **Then** that team's icon appears once.
3. **Given** a player whose rights were traded before they played, **When** their row is shown, **Then** the drafting team is the team that made the pick, and that team has no icon among the teams played for unless they later played there.
4. **Given** a player whose career has ended, **When** their row is shown, **Then** it shows the year their last NBA season ended, for example 2023 for 2022-23.
5. **Given** a player who appeared in the most recent completed season or the one in progress, **When** their row is shown, **Then** they are shown as active, with no retirement year.

### Edge Cases

- The 2003 draft has no tab, because the season before it (2002-03) is not on the site.
- A completed season whose draft has not been held or collected yet has an unavailable Draft tab.
- Forfeited picks, such as the last pick of the 2025 draft, are left out. The remaining picks keep their official numbers.
- A newly drafted class, such as 2026, has mostly blank careers. Players who have not appeared yet are shown as not having played, never as retired.
- A drafting team that has since moved or been renamed is shown under its name at the time, for example the New Jersey Nets.
- A player on two or more teams in one season has one point on the graph for that season.
- A season with very little playing time can produce an extreme PER. It is drawn within the graph's limits and in a muted color, so it is not mistaken for a real peak or collapse.
- A season with no available PER leaves a gap.
- A player who returns after missing a full season stops being shown as retired once they play again.
- On a phone-width screen, the page itself does not scroll sideways; the table scrolls within its card and the player's name and drafting team stay in view, including for players with ten or more teams.

## Requirements *(mandatory)*

### Functional Requirements

**The tab**

- **FR-001**: Each completed season MUST offer a Draft tab alongside its existing tabs, showing the draft held right after that season (the 2009 draft for 2008-09).
- **FR-002**: The tab MUST be unavailable for a season in progress and for any season whose draft records are missing, in the same way other empty tabs are unavailable.
- **FR-003**: The tab MUST NOT change which tab is shown first when a visitor opens a season.
- **FR-004**: The tab's contents MUST be the same whichever teams the visitor has selected.

**The draft list**

- **FR-005**: The pane MUST name the draft year and list every player selected, grouped by round and ordered by pick.
- **FR-006**: Each row MUST show the pick's number within its round, the player's name, and the drafting team's logo and name.
- **FR-007**: The drafting team MUST be the team that made the selection, named as it was at the time of the draft.
- **FR-008**: The name of a player who has played in the NBA MUST link to their history page. Other names MUST NOT be links.
- **FR-009**: A player who has never appeared in an NBA game MUST be marked as such, with no graph, team icons, retired status, or titles.

**PER graph**

- **FR-010**: Each player who has played MUST have a small line graph of regular season PER, with one point per season, visually consistent with the team ranking minimap.
- **FR-011**: All graphs in a class MUST share one PER scale and one span of seasons, running from the class's first season to the latest season on the site.
- **FR-012**: The line MUST be colored using the site's existing PER rating thresholds. Seasons below the site's existing small-sample limits MUST be drawn in a muted color.
- **FR-013**: PER values beyond the scale MUST be drawn at its edge, and the line MUST break across seasons with no value.
- **FR-014**: For a season split between teams, the point MUST be the average of the player's PER with each team, weighted by minutes played.
- **FR-015**: The information in the graph MUST be available in words to screen reader users, at least as the player's best season PER and the seasons they played.

**Achievements**

- **FR-016**: The Titles column MUST show the logo of the winning team once per championship, oldest first, with the team's name available in words, and MUST be blank for a player with none. Lost Finals, earlier playoff results, and season awards MUST NOT be shown.
- **FR-017**: A championship MUST count only if the player appeared in at least one postseason game for that team that year, matching the player history page.
- **FR-018**: Removed.
- **FR-019**: Removed.

**Teams and retirement**

- **FR-020**: Each row MUST show one icon, with the team's name available in words, for each team the player appeared for, in the order they first joined.
- **FR-021**: The Retired column MUST show a year for a player who has played in the NBA but not in the most recent completed season or later. The year MUST be the one in which their last season ended.
- **FR-025**: Activating the draft row on a player's history page, by click or Enter, MUST open that year's Draft tab and bring it into view. The row MUST NOT look or act clickable for undrafted players or years without a class.
- **FR-024**: Each row MUST show the player's age in whole years on the date of the draft, including players who never played, or a dash if their birth date is not known.
- **FR-023**: Each row MUST show the number of regular seasons the player has played, including one in progress and leaving out seasons they missed.
- **FR-022**: A player who does not meet the rule in FR-021 and has played MUST be shown as "Active" in the same column.

### Key Entities

- **Draft class**: One year's draft, linked to the season that ended just before it. Holds all selections in order.
- **Selection**: One pick in a draft class: round, position within the round, drafting team, and player.
- **Career summary**: What a selected player went on to do: PER by season, teams in order, championships, and either active, retired with a year, or never played.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From any completed season, visitors can reach that year's draft class in one action.
- **SC-002**: All 23 completed seasons on the site (2003-04 to 2025-26) show their draft class, and 100% of the players selected in those drafts are listed.
- **SC-003**: Pick, drafting team, teams played for, and last season match the published source for 100% of a sample of at least 20 players that includes traded picks, relocated teams, and players who never played.
- **SC-004**: Championship counts agree with the player history page for every listed player.
- **SC-005**: A visitor can name the best and the shortest-lived careers among a class's first ten picks within 30 seconds, without leaving the pane.
- **SC-006**: Opening a season is not noticeably slower than before for visitors who do not open the Draft tab.

## Assumptions

- "The year immediately preceding the draft" means the season that finished just before it, so 2003-04 holds the 2004 draft. This leaves out the 2003 class (LeBron James, Dwyane Wade, and others). Adding it would need a different home and is out of scope.
- "Retired" is worked out from the last NBA season played, because the site has no record of retirement announcements. A player who left to play overseas, or missed a whole completed season through injury, is therefore shown as retired.
- "Pane / page" is met by a tab on the season page. There is no separate address for a draft.
- PER is regular season only. Postseason PER is not graphed.
- Drafted players only. Undrafted players are not listed.
- The team a traded pick originally belonged to stays on the player history page and is not repeated here.
- Sorting, filtering, and searching the list are out of scope.
- Draft records, rosters, awards, and playoff results already collected for the site cover every class in scope, except birth dates, which are collected from the same source.
- Career details reflect the data at the site's last update and change as later seasons are added.
