# Software Planning, Requirement and Design
## for Campus Recycling and Waste Collection Management System (EcoBin MMU)

- **Tutorial Group:** TT6L / G03
- **Submission week:** Week 7
- **Version:** 1.0 / 27/12/2026

| Student name | Student ID | Assigned actor, use cases, diagrams and responsibilities |
|---|---|---|
| Mohammad Adam Hakeem bin Mohd Adha Taufek | 252UC242PM | **Role:** Project lead<br>**Actor:** Administrator<br>**Modules:** M1 User Management, M5 Notifications<br>**Use cases:** UC-01 to UC-04, UC-16 to UC-18<br>**Level 5:** OPT-02 Campus map and collection status tracking<br>**Diagrams:** System architecture<br>**Report sections:** 1.1 to 1.5, 5, 7<br>**Other:** Project setup, final PDF |
| Wong Tian Yang | 252UC2425U | **Actor:** Sustainability Officer<br>**Modules:** M2 Recycling Point and Bin Management, M5 Dashboard and Export<br>**Use cases:** UC-05, UC-06, UC-14, UC-15<br>**Level 5:** OPT-03 Waste trend analysis<br>**Diagrams:** ERD<br>**Report sections:** 4<br>**Other:** Database script and seed data |
| Aidan Khaliq bin Shahnazaruddin | 252UC242NE | **Actor:** Student/Staff<br>**Modules:** M3 Waste Reporting and Collection Management<br>**Use cases:** UC-07, UC-08, UC-13<br>**Level 5:** OPT-01 Recycling rewards and points<br>**Diagrams:** Use case diagram<br>**Report sections:** 2, 3.2 diagram, 8<br>**Other:** References and citation check |
| Muhammad Hafiy Al-Hafiizh bin Johari | 252UC242QY | **Actor:** Collection Worker<br>**Modules:** M4 Collection Scheduling and Assignment<br>**Use cases:** UC-09 to UC-12<br>**Level 5:** OPT-04 Collection route optimisation<br>**Diagrams:** Gantt chart, wireframes, navigation flow<br>**Report sections:** 1.6, 6<br>**Other:** Keep Gantt chart and risks updated weekly |

> Note: each member also writes the FRs, NFRs and use case descriptions for their own modules (Section 3) and their own weekly AI tracker entry (Section 9). M5 is split in two: Adam owns notifications and Tian Yang owns the dashboard and export, so that everyone has a similar amount of code to defend in Part II.

## Contents
- [Revision History](#revision-history)
- [1 Project Introduction and Planning](#1-project-introduction-and-planning)
  - [1.1 Background](#11-background)
  - [1.2 Problem Statement](#12-problem-statement)
  - [1.3 Target Users](#13-target-users)
  - [1.4 Scope and Exclusions](#14-scope-and-exclusions)
  - [1.5 Development Process](#15-development-process)
  - [1.6 Project Schedule](#16-project-schedule)
- [2 System Overview](#2-system-overview)
  - [2.1 Description](#21-description)
  - [2.2 Actors](#22-actors)
  - [2.3 Assumptions and Dependencies](#23-assumptions-and-dependencies)
- [3 Requirements Specification](#3-requirements-specification)
  - [3.1 Functional and Non-Functional Requirements](#31-functional-and-non-functional-requirements)
  - [3.2 Use Case Model](#32-use-case-model)
- [4 Logical Database Design](#4-logical-database-design)
  - [4.1 ERD](#41-erd)
  - [4.2 Entities](#42-entities)
- [5 High-level System Architecture](#5-high-level-system-architecture)
- [6 Preliminary User Interface Design](#6-preliminary-user-interface-design)
- [7 Traceability and Consistency](#7-traceability-and-consistency)
- [8 References](#8-references)
- [9 Weekly Progress Monitoring](#9-weekly-progress-monitoring)

## Revision History

| Version | Date | Author(s) | Description of Version |
|---|---|---|---|
| 0.1 | 18/11/2026 | Adam | First full draft of all sections for group review. Members 2 to 4 still placeholders. |
| 0.2 | 18/11/2026 | Adam | ERD fixes: optional worker on task, point may have no bins, SCHEDULE_DAY table for 1NF, STATUS_LOG real FKs, task waste type, lockout and token columns, enum values filled in. |
| 0.3 | 18/11/2026 | Adam | Rebalanced work: M5 split (notifications to Adam, dashboard/export to Member 2); report sections assigned per member. |
| 0.4 | 18/11/2026 | Adam | Checked against the official template and project description. Added route optimisation (OPT-04) so all four Level 5 features from the brief are covered, one per member. Use case headings numbered 3.2.x as in the template. |
| 0.5 | 18/11/2026 | Adam | Made the whole report consistent with the work split: Level 5 features added to task breakdown, Gantt chart, system overview, ERD (REWARD_TRANSACTION), architecture, navigation flow, screen list and traceability. |
| 0.6 | 09/12/2026 | Hafiy | Full use case descriptions for UC-09 and UC-11 in the same format as the others. Gantt chart and risk register updated for Week 5 (new risks R7, R8). Database changed from MySQL to SQLite to match the project code. Wireframes redrawn as annotated SVG images, plus two new ones for Schedules (UC-09) and Task Assignment (UC-10). Week 3 and Week 5 AI tracker entries for Hafiy. |
| 0.7 | 16/12/2026 | Adam | Cover page completed (group G03, Wong Tian Yang as Member 2) and draft note removed. Placeholder names "Member 2" and "Member 3" replaced with Tian Yang and Aidan in the scope, work breakdown, architecture ownership and screen tables. Adam's AI tracker entries for Weeks 2, 3 and 6 added; tracker entries labelled by member. |
| 0.8 | 16/12/2026 | Adam | Gantt chart updated to Week 6: done, in-progress and late tasks marked, task dependencies added, new tasks for the remaining use case descriptions and for redrawing diagrams as images, MS3 and MS5 milestones shown. Progress note rewritten for Week 6. |
| 0.9 | 16/12/2026 | Aidan | Full use case description for UC-08 Track Report Status added (3.2.8). In-text citations added in Sections 1.4, 1.5, 3, 3.2 and 5; references checked and two added (Agile Business Consortium, Mermaid). Email Service row in 2.2 corrected to match the use case diagram. Aidan's AI tracker entries for Weeks 2 to 6 added. |
| 0.10 | 19/12/2026 | Hafiy | Wireframes 7 (My Reports and Report Detail) and 8 (Leaderboard) added. Every wireframe now drawn in a laptop and an iPhone version. Hafiy's Week 3 and Week 5 tracker entries completed. |
| 0.11 | 19/12/2026 | Hafiy | Wireframes 9 to 13 added (Log In and Register, User Management, Campus Map, Points and Bins, Notifications), so every screen in the navigation flow has a wireframe. Wireframes bar marked done on the Gantt chart. Risk register updated to Week 6 (new risk R9). |
| 0.12 | 21/12/2026 | Adam | Use case descriptions added for the remaining eight use cases (3.2.9 to 3.2.16): UC-02, UC-03, UC-04, UC-05, UC-06, UC-14, UC-15 and UC-16. Every use case in the diagram now has a full description. |
| 0.13 | 21/12/2026 | Adam | Student survey dropped because the project brief does not require it: removed from the Gantt chart, WBS task 1.3 marked as dropped, risk R7 closed, survey note removed from Section 8 and from Aidan's responsibilities on the cover page. Remaining use case descriptions marked done on the Gantt chart and the progress note updated to Week 7. |
| 0.14 | 21/12/2026 | Adam | Traceability table (Section 7) completed with rows for NFR-05, NFR-06, NFR-07, NFR-08 and NFR-11, so every NFR is traced. NFR-05 added to UC-07, because NFR-05 names the report form. |
| 0.15 | 21/12/2026 | Adam | Use case diagram (3.2) redrawn as an image with UML stick-figure actors, replacing the Mermaid version. Administrator linked to UC-03 and UC-16; «include» Send Notification added for UC-02, UC-07 and Reset Password; Reset Password added as an «extend» of UC-01. Actor table (2.2) updated to match. Source in `docs/diagrams/`. |
| 0.16 | 22/12/2026 | Adam | System architecture diagram (Section 5) redrawn as an image, replacing the Mermaid version. Same tiers, modules and connections as before. Source in `docs/diagrams/`. |
| 0.17 | 22/12/2026 | Adam | Adam's AI tracker entries for Weeks 4 and 7 added to Section 9, and the Week 6 reflection completed. Cover page version updated. |
| 0.18 | 22/12/2026 | Adam | ERD (4.1) redrawn as an image in crow's-foot notation, replacing the Mermaid version. Same 11 entities, columns and 20 relationships; nullable and unique columns marked, and enum values moved to a table under the diagram. Source in `docs/diagrams/`. |
| 0.19 | 22/12/2026 | Adam | References checked: Mermaid now cited in Section 1.6, and the old draw.io note removed from Section 8. |
| 0.20 | 23/12/2026 | Hafiy | Risk register updated to Week 7: R2 reduced (MS3 met), status of R1, R3, R4, R5 and R9 updated (diagrams are now PNG; wireframes still to be exported to PNG for the PDF). Hafiy's Week 5 tracker entry now covers only getting the project running, and a new Week 6 entry covers the Part I progress check. New Week 2 entry (understanding the assignment) and Week 7 entry (final check before submission); comments added to Weeks 2, 3, 5 and 6. |
| 0.21 | 24/12/2026 | Adam | Tutor's clarifications applied. Administrator now manages accounts and monitors system usage: added FR-32, UC-17 Monitor System Usage (3.2.17), Wireframe 14 and `USER.last_login_at`; Administrator removed from the officer use cases, including UC-14. Reward point rules defined (10 points per resolved report). Use case diagram, ERD, navigation flow and traceability updated; the two tutor questions in Section 7 closed. |
| 0.22 | 24/12/2026 | Adam | Pre-submission fixes: use case headings now use the UC IDs; traceability review completed; Gantt chart, progress note and risk R9 updated; wireframe images exported to PNG; note added to Adam's Week 2 tracker. |
| 0.23 | 24/12/2026 | Adam | ERD: added LOGIN_LOG (replaces `USER.last_login_at`, so logins can be counted for past periods) and POINT_FOLLOW (following a point, OPT-02); `REWARD_TRANSACTION.report_id` is now required. |
| 0.24 | 24/12/2026 | Adam | Risks R1, R3 and R4 updated; FR-29 and UC-12 now cover the notification to users who follow a collected point. |
| 0.25 | 24/12/2026 | Adam | Rubric check: UC-01 and architecture diagram corrected for the Administrator role; risk owners and NFR priorities added; ERD relationship reasons and normalisation note added; unnumbered use cases explained; navigation flow split by role; Gantt wording corrected. |
| 0.26 | 24/12/2026 | Adam | Added UC-18 View Recycling Points and Map (3.2.18, use case diagram, traceability), so FR-12 and OPT-02 have a use case for all actors; architecture diagram and subsystem table now show the reads between modules. |
| 0.27 | 24/12/2026 | Adam | Figures and tables in Sections 1 to 7 numbered and captioned; progress note and risks R1 and R4 brought up to date. |
| 0.28 | 24/12/2026 | Adam | Consistency fixes: account status Pending; 8-character password minimum; system-raised damaged-bin reports; missed tasks keep status Missed; followed-point notifications; worker navigation to the map; screen and NFR traceability tables completed. |
| 0.29 | 24/12/2026 | Adam | Wireframe 10 now shows the temporary password set by the administrator, matching UC-04; Wireframe 14 heading separated from the figure caption above it. |
| 0.30 | 24/12/2026 | Adam | Wireframes matched to use cases: phone field (10), reassigning Missed tasks (6), bin edit and deactivate (12); UC-14 trend wording now matches the dashboard. |
| 0.31 | 24/12/2026 | Adam | Rubric gaps: Wireframe 15 (My Profile) added; email notification setting added to FR-06 and UC-03; log out flow added to UC-01; daily backup added to the architecture. |
| 0.32 | 25/12/2026 | Adam | Section 6 introduction now lists the My Profile wireframe; risks R1 and R4 list the latest pull requests. |
| 1.0 | 27/12/2026 | Adam | Submission version: project objectives and assumption A7 added; backup owners named; FR-02, FR-16, FR-29, UC-01 and UC-13 corrected; use case descriptions reordered UC-01 to UC-18 (section and table numbers changed); NFR-01 to NFR-04 traced separately; API interface table added; progress note, Gantt chart and risk R9 brought up to date; typing errors corrected in one tracker entry; STATUS_LOG `note` column added; FR-29 and Wireframes 2, 3, 9 and 12 aligned with the use cases. |

---

## 1 Project Introduction and Planning

### 1.1 Background
MMU Cyberjaya has recycling bins spread across faculty buildings, hostels, the library and the cafeterias. Today, bins are emptied on a fixed routine by the cleaning contractor, and problems such as an overflowing bin or a dumped pile of boxes are reported informally, usually by telling a guard or a cleaner, or not at all. The campus sustainability office has no single record of how much is recycled, which bins fill up fastest, or how quickly reported problems get fixed.

EcoBin MMU is a web application that brings this into one place. Students and staff can find recycling points and report waste problems. Sustainability officers manage bins and schedules and assign collection work. Collection workers see their tasks for the day and record what they collected. The data collected along the way feeds simple recycling performance reports.

### 1.2 Problem Statement
Waste collection on campus is run on a fixed routine with no feedback from the people using the bins. Full or damaged bins stay that way until the next round, reports from students get lost because there is no channel for them, and the sustainability office cannot measure recycling volumes or collection response times. The project aims to give the campus a single system for reporting, scheduling, assigning and recording waste collection, so that problems are fixed faster and recycling performance can be measured.

**Project objectives**

1. A student can submit a waste report in no more than 4 steps and under 1 minute (NFR-07).
2. Every report has a recorded status history that its reporter can follow from submission to closure (FR-14, FR-15, NFR-09).
3. Scheduled collection tasks are generated automatically each day, and every completed task records the weight collected per bin (FR-20, FR-24).
4. Officers can view weight collected by waste type and point, and the average report resolution time, for a chosen date range (FR-26, FR-27).

### 1.3 Target Users
- **Students and staff** of MMU Cyberjaya who use the recycling bins and want to report problems or check where to recycle.
- **Collection workers** (cleaning contractor staff) who empty bins and handle reported issues.
- **Sustainability officers** from the campus facilities or sustainability unit who plan collections and monitor performance.
- **System administrators** who manage user accounts and monitor overall system usage.

### 1.4 Scope and Exclusions

**In scope (mandatory core modules)**

*Table 1.1: In-scope modules and functions*

| Module | Included functions |
|---|---|
| M1 User Management | Registration with MMU email, login/logout, role-based access, profile update, password reset, admin account management (activate, deactivate, change role), system usage monitoring |
| M2 Recycling Point and Bin Management | Add, edit and deactivate recycling points (building, location, description); add, edit and deactivate bins at each point (waste type, capacity, fill status, QR code) |
| M3 Waste Reporting and Collection Management | Report a waste issue with category, description and photo; track report status; officer reviews, prioritises and resolves reports; duplicate reports closed as duplicates, not deleted |
| M4 Collection Scheduling and Assignment | Create recurring collection schedules per point and waste type; generate daily collection tasks; assign tasks to workers; workers update task status and record collected weight |
| M5 Recycling Performance Reporting and Notifications | Dashboard and reports on collected weight by waste type, point and period; report response times; in-app and email notifications for status changes and assignments |

**Level 5 extensions (the four listed in the project brief (Multimedia University, 2026); one per member, started after that member's core FRs pass testing)**
- Recycling rewards and points-based recognition for resolved reports (OPT-01, Aidan)
- Interactive recycling location map and collection status tracking (OPT-02, Adam)
- Waste generation trend analysis by week and month (OPT-03, Tian Yang)
- Collection route optimisation: suggested visiting order for a worker's tasks based on bin locations (OPT-04, Hafiy)

**Excluded**
- Real IoT fill-level sensors. Fill status is updated manually by workers and through reports.
- Turn-by-turn navigation or live GPS tracking of workers. Route optimisation (OPT-04) only orders the stops.
- Native mobile apps. The web app will be responsive instead.
- Payment, contractor billing or payroll.
- Integration with MMU's real student information system or CAMSYS login. Registration uses MMU email addresses only.

### 1.5 Development Process
We will use an **incremental model with weekly iterations**, run in a light Scrum style (weekly planning on Monday, a short check-in mid-week, a review with the tutor during the tutorial). Both are process models described by Pressman and Maxim (2020).

Reasons for this choice:
- The project has two hard submission points. Part I (Week 7) needs stable requirements and design, and Part II (Week 12) needs working software. An incremental model lets us fix the requirements baseline in Part I and then build and test one module increment at a time in Part II.
- Each member owns one or two modules, so increments map cleanly to people. Modules can be built in parallel once the shared database schema and the authentication module (M1) are in place.
- The weekly AI Thought Partner Tracker and tutor check-ins already give a weekly rhythm, so weekly iterations fit the course.
- A pure waterfall model would leave no time to react to tutor feedback on the design. A full Scrum process with daily stand-ups is too heavy for a four-person student team with other courses.

### 1.6 Project Schedule

**Work breakdown and responsibility**

*Table 1.2: Work breakdown and responsibility*

| WBS | Task | Owner | Week |
|---|---|---|---|
| 1.1 | Form group, agree on roles and tools (GitHub, WhatsApp) | All | 1–2 |
| 1.2 | Background, problem statement, scope, development process | Adam | 2 |
| 1.3 | Requirements elicitation (student survey). Dropped on 21/12/2026 because the project brief does not require it; the requirements come from the brief and the group's own analysis (see R7). | Aidan | — |
| 1.4 | FR/NFR list and prioritisation | Each member for own modules; Adam merges | 3 |
| 1.5 | Use case diagram and use case descriptions | Aidan (diagram, Section 2), each member (own UCs) | 3–4 |
| 1.6 | ERD and data dictionary | Tian Yang | 4–5 |
| 1.7 | System architecture | Adam | 5 |
| 1.8 | Wireframes and navigation flow | Hafiy | 5–6 |
| 1.9 | Traceability table and consistency check | Adam | 6 |
| 1.9a | Gantt chart and risk register (kept updated weekly) | Hafiy | 2–7 |
| 1.9b | References and citation check | Aidan | 6 |
| 1.10 | Final review, PDF export, submission | All | 7 |
| 2.1 | Project setup, M1 authentication and role guard | Adam | 8 |
| 2.1a | Database schema script (from ERD) and seed data | Tian Yang | 8 |
| 2.2 | Module implementation: M2 + M5 reporting (Tian Yang), M3 (Aidan), M4 (Hafiy), M5 notifications (Adam) | Module owners | 8–11 |
| 2.2a | Level 5 features: OPT-01 rewards (Aidan), OPT-02 map and status tracking (Adam), OPT-03 trend analysis (Tian Yang), OPT-04 route optimisation (Hafiy) | Feature owners | 10–11 |
| 2.3 | Integration and testing | All | 11–12 |
| 2.4 | Individual reports and oral defence prep | Each member | 12–13 |

**Milestones**

*Table 1.3: Project milestones*

| ID | Milestone | Date |
|---|---|---|
| MS1 | Group formed and roles agreed | 20/11/2026 |
| MS2 | Requirements baseline (FRs, NFRs, use cases) reviewed by tutor | 06/12/2026 (Wk 4) |
| MS3 | Design complete (ERD, architecture, wireframes) | 20/12/2026 (Wk 6) |
| MS4 | Part I submitted | 27/12/2026 (Wk 7) |
| MS5 | Core modules integrated | 24/01/2027 (Wk 11) |
| MS6 | Part II submitted | 31/01/2027 (Wk 12) |
| MS7 | Individual oral defence | 01–05/02/2027 (Wk 13) |

**Gantt chart**

The Gantt chart (Figure 1.1) and the navigation flow in Section 6 are drawn with Mermaid (Mermaid, n.d.).

```mermaid
gantt
    title EcoBin MMU schedule, status at 27/12/2026 (Week 7)
    dateFormat  YYYY-MM-DD
    axisFormat  %d %b
    todayMarker off
    section Part I
    Group formation                      :done,   p1, 2026-11-10, 2026-11-20
    Background and scope                 :done,   p2, 2026-11-16, 7d
    FR/NFR and prioritisation            :done,   p4, after p2, 7d
    Use case diagram and principal UCs   :done,   p5, after p2, 14d
    MS2 requirements baseline            :done, milestone, m2, 2026-12-06, 0d
    Remaining use case descriptions      :done,   p5b, 2026-12-14, 2026-12-21
    ERD and data dictionary              :done,   p6, after p4, 14d
    Architecture                         :done,   p7, 2026-12-07, 7d
    Wireframes                           :done,   p8, 2026-12-07, 2026-12-19
    Traceability and review              :done,   p9, 2026-12-14, 2026-12-20
    MS3 design complete                  :milestone, m3, 2026-12-20, 0d
    Diagrams redrawn as images           :done,   p11, 2026-12-14, 2026-12-22
    Final review, PDF export and submit  :active, p10, after p9, 7d
    MS4 Part I submitted                 :milestone, m4, 2026-12-27, 0d
    section Part II
    Project skeleton (set up early)      :done,   q0, 2026-11-23, 7d
    Setup and M1 authentication          :        q1, after p10, 7d
    M2 to M5 implementation              :        q2, after q1, 21d
    Level 5 features                     :        q5, 2027-01-11, 14d
    MS5 core modules integrated          :milestone, m5, 2027-01-24, 0d
    Integration and testing              :        q3, 2027-01-18, 14d
    MS6 Part II submitted                :milestone, m6, 2027-01-31, 0d
    Oral defence                         :        q4, 2027-02-01, 5d
```

*Figure 1.1: Project Gantt chart, status at Week 7*

**Progress at Week 7 (27/12/2026).** Grey bars are done, blue bars are in progress or planned and red bars are behind schedule. Group formation, background and scope, the FR/NFR list, the use case diagram, the ERD, the architecture and all 15 wireframes (each in a laptop and an iPhone version; 13 finished 19/12/2026 and the System Usage and My Profile ones on 24/12/2026) are done. Descriptions for the first 16 use cases were finished on 21/12/2026, one day after MS3, UC-17 was added on 24/12/2026 after the tutor's clarification, and UC-18 View Recycling Points and Map the same day after a coverage check. The student survey was dropped on 21/12/2026: the project brief does not ask for one, so it no longer appears on the chart (see R7). The traceability review and the redrawing of the diagrams as images were completed on 24/12/2026. The final review and PDF export were completed on 27/12/2026, and submission follows. Dependencies are shown with `after`: FR/NFR and the use case model follow the background and scope, the ERD follows the FR/NFR list, final review follows the traceability review, and each Part II stage starts when the previous one ends.

**Project risks**

*Table 1.4: Project risk register*

| ID | Risk | Owner | Likelihood | Impact | Mitigation | Status (Week 7) |
|---|---|---|---|---|---|---|
| R1 | A member drops the course or stops contributing | Adam | Medium | High | Each module has a named backup owner (M1: Aidan; M2: Adam; M3: Hafiy; M4: Tian Yang; M5 notifications: Tian Yang; M5 dashboard: Adam); weekly check-in records who did what in the tracker and Git history | Open. All four members are named and active; work in Week 7 is going through pull requests (PR #8 to PR #23). |
| R2 | Clashing deadlines from other courses near Weeks 6–7 | Hafiy | High | Medium | Aim to finish design by Week 6 (MS3) so Week 7 is review only | Reduced. MS3 was met on 20/12/2026: the ERD, architecture and all 13 wireframes were done, and the last use case descriptions followed on 21/12/2026. Week 7 is kept for proofreading, PDF export and submission on 27/12/2026. |
| R3 | Requirements change after tutor feedback | Adam | Medium | Medium | Get the requirements baseline reviewed at MS2; log every change in the Revision History | Occurred in Week 7. The tutor's clarification on 24/12/2026 changed the Administrator role (FR-32, UC-17 added) and asked the group to define the reward point rules; the student survey was also dropped (see R7). The report was updated and every change is logged in the Revision History. |
| R4 | Merge conflicts or lost work | Adam | Medium | Medium | One GitHub repo, feature branches per module, pull requests reviewed by one other member | Open. Feature branches and pull requests are in use; members pull `main` before starting, and PR #8 to PR #10 were reviewed and merged into `main`; PR #11 to PR #23 have also been merged. |
| R5 | Scope creep from Level 5 features | Tian Yang | Medium | High | Level 5 features (OPT-01 to OPT-04) start only after all core FRs pass testing | Open. Level 5 work has not started; it is planned for Weeks 10–11 in Part II. |
| R6 | Team members unfamiliar with chosen stack | Adam | Medium | Medium | Use a stack most members already know (React, Node.js, SQLite); Adam sets up the project skeleton in Week 8 | Reduced. The project skeleton was set up early (Week 3) and runs locally; the server start script was fixed to work on Windows on 19/12/2026. |
| R7 | Requirements elicitation (student survey) finishes late, so requirements are not backed by user evidence | Aidan | High | Medium | Run a short online survey of at least 10 students by 13/12/2026; update any FR the results change and cite the survey in Section 8 | Closed (21/12/2026). The survey was dropped because the project brief does not require it. The requirements are based on the brief's key processes and the group's own analysis, and the assumptions behind them are listed in 2.3. |
| R8 | Native build tools missing on Windows laptops (the SQLite driver compiles from source), so a member cannot run the project | Hafiy | Medium | Medium | Install Visual Studio Build Tools (C++ workload) once; setup steps shared in the group chat | Reduced. Build Tools installed on Hafiy's laptop; `npm run dev` also made to work on Windows (19/12/2026). |
| R9 | Wireframe and diagram images (SVG) do not show, or show blurred, in the exported PDF | Adam | Medium | Medium | Export every figure to PNG and check each page of the PDF in Week 7 before submitting | Open. The use case diagram, ERD, architecture diagram and all 30 wireframe images are now PNG. The PDF was exported on 27/12/2026 with the Mermaid charts rendered as images, and its page layout was checked. |

---

## 2 System Overview

### 2.1 Description
EcoBin MMU supports five main business processes.

1. **Account and access management (M1).** Students and staff register using their MMU email and log in. The administrator manages all accounts, assigns roles (Student/Staff, Collection Worker, Sustainability Officer, Administrator) and can deactivate and reactivate accounts. The administrator also monitors overall system usage, but does not do the officer's tasks. Every page and action is restricted by role.
2. **Recycling point and bin management (M2).** The sustainability officer keeps the list of recycling points (for example "FCI Building Lobby") and the bins at each point, each with a waste type, capacity and current fill status. Each bin gets a QR code that links straight to the report form for that bin.
3. **Waste reporting (M3).** A student or staff member reports a problem such as a full bin, overflow, a damaged bin, contamination or illegal dumping, with an optional photo. The officer reviews the report, sets its priority, and either turns it into a collection task, resolves it directly, or closes it as a duplicate. The reporter can follow the report's status.
4. **Collection scheduling and assignment (M4).** The officer sets recurring schedules (for example paper bins at the library every Monday and Thursday). The system generates collection tasks from schedules each day, and the officer assigns these, along with tasks from urgent reports, to collection workers. Workers see their task list, mark tasks as in progress or completed, and record the weight collected per bin.
5. **Performance reporting and notifications (M5).** The system turns collection records and reports into dashboards showing weight collected by waste type, point and period, open and overdue tasks, and average report response time. Users get in-app and email notifications when a report changes status or a task is assigned.

On top of these core processes, the system adds the four Level 5 features from the project brief: reward points and a leaderboard for students whose reports are resolved (OPT-01), a campus map showing each point's bin and collection status (OPT-02), trend analysis of waste collected (OPT-03), and a suggested visiting order for each worker's daily tasks (OPT-04).

### 2.2 Actors

*Table 2.1: Actors and their use cases*

| Actor | Use Cases |
|---|---|
| Student/Staff | UC-01 Log In, UC-02 Register Account, UC-03 Manage Own Profile, UC-07 Submit Waste Report, UC-08 Track Report Status, UC-16 View Notifications, UC-18 View Recycling Points and Map |
| Collection Worker | UC-01 Log In, UC-03 Manage Own Profile, UC-11 View Assigned Tasks, UC-12 Update Task and Record Collection, UC-16 View Notifications, UC-18 View Recycling Points and Map |
| Sustainability Officer | UC-01 Log In, UC-03 Manage Own Profile, UC-05 Manage Recycling Points, UC-06 Manage Bins, UC-13 Review and Resolve Reports, UC-09 Manage Collection Schedules, UC-10 Assign Collection Tasks, UC-14 View Performance Dashboard, UC-15 Generate Performance Report, UC-16 View Notifications, UC-18 View Recycling Points and Map |
| Administrator | UC-01 Log In, UC-03 Manage Own Profile, UC-04 Manage User Accounts, UC-16 View Notifications, UC-17 Monitor System Usage, UC-18 View Recycling Points and Map |
| Email Service (external system) | Sends emails triggered by UC-02, UC-07, UC-10, UC-12, UC-13 and Reset Password |

### 2.3 Assumptions and Dependencies
- **A1.** The system covers one campus (MMU Cyberjaya) with up to 30 recycling points, 150 bins, 10 collection workers, 5 officers and around 5,000 registered users.
- **A2.** There are no fill-level sensors. Bin fill status is set by workers after collection and changed to "Full" automatically when a "full bin" report is accepted.
- **A3.** Collected weight is entered manually by workers from a hand-held scale, rounded to 0.1 kg.
- **A4.** Students and staff have an active MMU email address (`@student.mmu.edu.my` or `@mmu.edu.my`). Workers and officers are created by the administrator.
- **A5.** Users access the system from a modern browser (Chrome, Safari, Edge, Firefox) on a laptop or phone with internet access.
- **A6.** Collections happen during working hours (8 am to 6 pm, Monday to Saturday). Tasks are generated each day at 6 am.
- **A7.** The description of current practice in 1.1 and 1.2 (fixed collection rounds, informal reporting, no central record) is the group's assumption and has not been confirmed with the facilities office.
- **D1.** The system depends on an SMTP email service (for example Gmail SMTP or a free transactional email tier) for email notifications and password reset.
- **D2.** Built with permitted technologies: React (frontend), Node.js with Express (backend), SQLite (database).
- **D3.** Photo uploads are stored on the server file system for the prototype. A production version would need cloud storage.

---

## 3 Requirements Specification

The requirements are organised following the IEEE recommended practice for software requirements specifications (IEEE, 1998). Functional requirements state what the system must do, and non-functional requirements state constraints on how well it does it, such as performance, security and usability (Sommerville, 2016).

Priority uses the MoSCoW method (Agile Business Consortium, n.d.): **M** = Must, **S** = Should, **C** = Could.

### 3.1 Functional and Non-Functional Requirements

**Functional requirements**

*Table 3.1: Functional requirements*

| Identifier | Description | Priority | Module |
|---|---|---|---|
| FR-01 | The system shall let a student or staff member register with name, MMU email, phone and password (at least 8 characters), and shall reject emails outside the MMU domains. | M | M1 |
| FR-02 | The system shall send a verification link to the registered email; the account stays Pending until verified. | S | M1 |
| FR-03 | The system shall let registered users log in with email and password and log out. | M | M1 |
| FR-04 | The system shall lock an account for 15 minutes after 5 failed login attempts in a row. | S | M1 |
| FR-05 | The system shall let users reset a forgotten password through a time-limited email link (valid 30 minutes). | S | M1 |
| FR-06 | The system shall let users view and edit their own name, phone and password, and switch email notifications on or off. | M | M1 |
| FR-07 | The administrator shall be able to create worker and officer accounts, change any user's role, and activate or deactivate accounts. | M | M1 |
| FR-08 | The system shall restrict each page and API endpoint to the roles allowed to use it. | M | M1 |
| FR-09 | The officer shall be able to add, edit and deactivate recycling points with name, building, floor/area description and map coordinates. | M | M2 |
| FR-10 | The officer shall be able to add, edit and deactivate bins at a point with waste type (paper, plastic, metal, glass, e-waste, general), capacity in litres and fill status (Empty, Half, Full, Overflowing, Damaged). | M | M2 |
| FR-11 | The system shall generate a unique QR code for each bin that opens the report form with the bin pre-selected. | S | M2 |
| FR-12 | All users shall be able to view the list of active recycling points and the waste types accepted at each. | M | M2 |
| FR-13 | Students/staff shall be able to submit a waste report choosing a point (and optionally a bin), a category (Full Bin, Overflow, Damaged Bin, Contamination, Illegal Dumping, Other), a description and an optional photo. | M | M3 |
| FR-14 | The system shall give each report a status of Submitted, Under Review, Assigned, Resolved, Rejected or Duplicate, and record the time of each status change. | M | M3 |
| FR-15 | Reporters shall be able to view a list of their own reports with current status. | M | M3 |
| FR-16 | The officer shall be able to review reports, set priority (Low, Medium, High), and resolve, reject, convert to a collection task, or close as duplicate of another report. Converting a Full Bin report to a task shall set the named bin's fill status to Full. | M | M3 |
| FR-17 | The system shall not allow reports or completed tasks to be deleted; they can only be closed. | M | M3 |
| FR-18 | The system shall warn the reporter if an open report with the same bin and category already exists in the last 24 hours. | S | M3 |
| FR-19 | The officer shall be able to create, edit and deactivate recurring collection schedules for a point and waste type, with days of the week and time slot. | M | M4 |
| FR-20 | The system shall generate collection tasks each day from active schedules. | M | M4 |
| FR-21 | The officer shall be able to assign any unassigned task, including tasks created from reports, to an active collection worker, and reassign it before it starts. | M | M4 |
| FR-22 | Collection workers shall be able to view their assigned tasks for today and the next 7 days, sorted by time and priority. | M | M4 |
| FR-23 | Workers shall be able to set a task to In Progress or Completed, or Missed with a reason. | M | M4 |
| FR-24 | When completing a task, the worker shall record the weight (kg) collected per bin and update each bin's fill status. | M | M4 |
| FR-25 | Completing a task created from a report shall automatically set that report to Resolved. | M | M4 |
| FR-26 | The system shall show officers a dashboard with total weight collected by waste type and by point for a chosen date range. | M | M5 |
| FR-27 | The dashboard shall show open reports, overdue tasks (not completed by end of scheduled day) and average report resolution time. | M | M5 |
| FR-28 | The officer shall be able to export a monthly performance report as PDF or CSV. | S | M5 |
| FR-29 | The system shall send an in-app notification, and an email where enabled, when a user's report changes status, a task is assigned to or moved from a worker, a new report is submitted, a task is completed or marked Missed, or the day's tasks are generated (to officers), or a recycling point the user follows is collected. | M | M5 |
| FR-30 | Users shall be able to view notifications and mark them as read. | M | M5 |
| FR-31 | The system shall notify officers when a High priority report has had no action for 4 working hours. | S | M5 |
| FR-32 | The system shall show the administrator a system usage summary: user accounts by role and status, and, for a chosen date range, new registrations, users who logged in, reports submitted and tasks completed. | S | M1 |
| OPT-01 | The system could award reward points to reporters for reports that are resolved (not rejected or duplicate) and show a leaderboard. | C | M3 |
| OPT-02 | The system could show recycling points on an interactive campus map with colour-coded bin status, and let users follow each point's collection status for the day (Scheduled, In Progress, Collected), with a notification when a followed point is collected. | C | Map (reads M2, M4) |
| OPT-03 | The system could show weekly and monthly trend charts of waste collected by type, and flag points whose weekly weight rises more than 30% over their 4-week average. | C | M5 |
| OPT-04 | The system could suggest a visiting order for a worker's tasks for the day, using the recycling points' coordinates and a nearest-neighbour ordering starting from the facilities office. | C | M4 |

**Reward point rules (OPT-01)**
1. A reporter earns 10 points when their report changes to Resolved, whether an officer resolves it (UC-13) or a worker completes the task created from it (UC-12).
2. Each report earns points at most once.
3. Reports that are rejected or closed as duplicates earn no points.
4. Only Student/Staff users earn points. Points do not expire and are not redeemed; they are used for the leaderboard (this month and all time).

**Non-functional requirements**

*Table 3.2: Non-functional requirements*

| Identifier | Category | Description | Priority |
|---|---|---|---|
| NFR-01 | Security | Passwords shall be stored as bcrypt hashes (cost factor 10 or higher), never in plain text. | M |
| NFR-02 | Security | Authenticated sessions shall use signed tokens that expire after 2 hours of inactivity. | M |
| NFR-03 | Security | All inputs shall be validated on the server; SQL queries shall use parameterised statements. | M |
| NFR-04 | Security | Photo uploads shall be limited to JPG or PNG, maximum 5 MB. | M |
| NFR-05 | Performance | Main pages (task list, report form, dashboard) shall load within 3 seconds with 50 concurrent users in the test environment. | S |
| NFR-06 | Performance | Notifications shall appear in-app within 1 minute of the triggering event. | S |
| NFR-07 | Usability | A student shall be able to submit a waste report in no more than 4 steps and under 1 minute (measured in a usability test with 5 students). | S |
| NFR-08 | Usability | All pages shall be usable on screens from 360 px wide (phones) to 1920 px. | M |
| NFR-09 | Reliability | Every status change on reports and tasks shall be stored with user and timestamp so the history can be audited. | M |
| NFR-10 | Reliability | The database shall be backed up daily; a failed task completion shall not leave partial weight records (single transaction). | S |
| NFR-11 | Maintainability | The backend shall be split into one module per subsystem (M1 to M5) with a shared data access layer. | S |

### 3.2 Use Case Model

**Use case diagram**

The diagram (Figure 3.1) uses standard UML use case notation: actors, use cases, a system boundary, and «include» and «extend» relationships (uml-diagrams.org, n.d.). Lines between actors and use cases are plain associations; only «include» and «extend» relationships have arrows.

![Use case diagram for EcoBin MMU](diagrams/use-case-diagram.png)

*Figure 3.1: Use case diagram*

**Relationships shown**
- **«include» Send Notification:** UC-02 Register Account (verification email), UC-07 Submit Waste Report, UC-10 Assign Collection Tasks, UC-12 Update Task and Record Collection, UC-13 Review and Resolve Reports, and Reset Password (reset link). Send Notification uses the Email Service, an external system outside the boundary.
- **«extend»:** Reset Password extends UC-01 Log In (alternative flow A3 in 3.2.1), and UC-15 Generate Performance Report extends UC-14 View Performance Dashboard.
- A use case shared by several actors appears once, with an association to each of them.
- **Reset Password** and **Send Notification** carry no UC number because no actor starts them as a separate goal. Reset Password is described in UC-01 (alternative flow A3, FR-05). Send Notification is the shared step included by the use cases above (FR-29).
- All four actors are linked to UC-01 Log In. All use cases except UC-02 and Reset Password require the actor to be logged in.

#### 3.2.1 UC-01 Log In

*Table 3.3: Use case description: UC-01 Log In*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-01** |
| Actors | | Student/Staff, Collection Worker, Sustainability Officer, Administrator |
| Trigger | | User opens the system and clicks **Log In**. |
| Preconditions | | User has an active, verified account. |
| Normal Flow | Description | 1. User enters email and password and clicks **Log In**.<br>2. System checks the account exists, is active and the password matches.<br>3. System creates a session and records the login time.<br>4. System redirects the user to the home page for their role (Student: My Reports; Worker: Today's Tasks; Officer: Dashboard; Admin: User Management). |
| | Postconditions | User is logged in with a session that expires after 2 hours of inactivity. |
| Alternative flows and exceptions | | **A1 Wrong password:** at step 2 the system shows "Incorrect email or password" with the number of tries left, and increments the failed-attempt count. After 5 failures the account is locked for 15 minutes (FR-04).<br>**A2 Account not active:** for a Pending account the system offers to resend the verification email (FR-02). For a deactivated account it asks the user to contact the administrator.<br>**A3 Forgot password:** user clicks **Forgot password**, enters email, and the system sends a reset link (FR-05).<br>**A4 Log out:** a logged-in user clicks **Log out**; the system ends the session and returns to the login page (FR-03). |
| Non-functional requirements | | NFR-01, NFR-02, NFR-03 |

#### 3.2.2 UC-02 Register Account

*Table 3.4: Use case description: UC-02 Register Account*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-02** |
| Actors | | Student/Staff, Email Service |
| Trigger | | A new user opens the system and clicks **Register** on the login page. |
| Preconditions | | The user is not logged in and has an MMU email address (`@student.mmu.edu.my` or `@mmu.edu.my`). |
| Normal Flow | Description | 1. System shows the registration form.<br>2. User enters name, MMU email, phone number and password, then types the password again to confirm it.<br>3. User clicks **Register**.<br>4. System checks that the email is in an MMU domain and is not already registered, and that the password has at least 8 characters.<br>5. System saves the account with role Student/Staff and status Pending, with the password stored as a bcrypt hash.<br>6. System sends a verification link to the email address through the Email Service (FR-02).<br>7. User opens the link. System sets the account to Active and shows a message saying they can now log in. |
| | Postconditions | A verified Student/Staff account exists, and the user can log in (UC-01). |
| Alternative flows and exceptions | | **A1 Link expired or lost:** user asks for a new link from the login page (UC-01 A2). The system sends a new link and the old one stops working.<br>**E1 Email outside MMU domains:** at step 4 the system shows "Please use your MMU email" and does not save (FR-01).<br>**E2 Email already registered:** system shows a message and offers a link to the login page.<br>**E3 Passwords do not match, or password shorter than 8 characters:** system highlights the field and does not save. |
| Non-functional requirements | | NFR-01, NFR-03, NFR-08 |

#### 3.2.3 UC-03 Manage Own Profile

*Table 3.5: Use case description: UC-03 Manage Own Profile*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-03** |
| Actors | | Student/Staff, Collection Worker, Sustainability Officer, Administrator |
| Trigger | | User clicks **My Profile** in the main menu. |
| Preconditions | | User is logged in (UC-01). |
| Normal Flow | Description | 1. System shows the user's name, email, phone number, role and email notification setting. Email and role are read-only.<br>2. User edits their name or phone number, or switches email notifications on or off.<br>3. User clicks **Save**.<br>4. System validates the input, saves the changes and shows a confirmation. |
| | Postconditions | The user's profile shows the new details. |
| Alternative flows and exceptions | | **A1 Change password:** at step 2 the user clicks **Change Password**, enters their current password and the new one twice. The system checks the current password, saves the new hash and keeps the user logged in.<br>**E1 Wrong current password:** system shows an error and keeps the old password.<br>**E2 Invalid input:** an empty name or a badly formatted phone number is highlighted and not saved. |
| Non-functional requirements | | NFR-01, NFR-03, NFR-08 |

#### 3.2.4 UC-04 Manage User Accounts

*Table 3.6: Use case description: UC-04 Manage User Accounts*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-04** |
| Actors | | Administrator |
| Trigger | | Administrator opens **User Management**. |
| Preconditions | | Administrator is logged in (UC-01). |
| Normal Flow | Description | 1. System lists all users with name, email, role and status. The administrator can search by name or email and filter by role.<br>2. Administrator clicks **Add User** to create a Collection Worker or Sustainability Officer account.<br>3. Administrator enters name, email, phone, role and a temporary password.<br>4. System validates the input, stores the password as a bcrypt hash and creates the account as Active.<br>5. System shows the new account in the list, and the administrator gives the temporary password to the new user, who changes it in UC-03. |
| | Postconditions | The new staff account exists with the chosen role and can log in (UC-01). |
| Alternative flows and exceptions | | **A1 Change role:** administrator selects a user and picks a new role. The new role applies from the user's next request (FR-08).<br>**A2 Deactivate:** administrator deactivates an account. The user can no longer log in, and if they are a worker, their open tasks go back to the unassigned list (UC-10 E2). Accounts are deactivated, not deleted, so their reports and records stay in the history.<br>**A3 Reactivate:** administrator sets an inactive account back to Active.<br>**E1 Email already in use:** system shows a message and does not create the account.<br>**E2 Own account:** the system does not let the administrator deactivate their own account or remove their own Administrator role. |
| Non-functional requirements | | NFR-01, NFR-03, NFR-09 |

#### 3.2.5 UC-05 Manage Recycling Points

*Table 3.7: Use case description: UC-05 Manage Recycling Points*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-05** |
| Actors | | Sustainability Officer |
| Trigger | | Officer opens **Points and Bins**. |
| Preconditions | | Officer is logged in (UC-01). |
| Normal Flow | Description | 1. System lists recycling points with name, building, floor or area, number of bins and status.<br>2. Officer clicks **Add Point**.<br>3. Officer enters name, building, floor or area description, and map coordinates (typed in or picked on the campus map).<br>4. Officer clicks **Save**.<br>5. System validates the input, saves the point as Active, and shows it in the list and on the campus map (OPT-02). |
| | Postconditions | The new point is active and can have bins added to it (UC-06). Students see it in the Recycling Points list (FR-12). |
| Alternative flows and exceptions | | **A1 Edit:** officer changes a point's details. Existing reports, tasks and records keep their link to the point.<br>**A2 Deactivate:** officer deactivates a point. It no longer appears in the report form or the public list, and no new tasks are generated for it. Points are deactivated, not deleted.<br>**E1 Missing name or building:** system highlights the field and does not save.<br>**E2 Duplicate name:** if an active point with the same name already exists, the system shows a message and does not save.<br>**E3 Open tasks on deactivation:** if the point has tasks that are not finished, the system warns the officer and asks them to confirm. |
| Non-functional requirements | | NFR-03, NFR-09 |

#### 3.2.6 UC-06 Manage Bins

*Table 3.8: Use case description: UC-06 Manage Bins*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-06** |
| Actors | | Sustainability Officer |
| Trigger | | Officer opens a recycling point from **Points and Bins** and goes to its bins. |
| Preconditions | | Officer is logged in (UC-01). The recycling point exists and is active. |
| Normal Flow | Description | 1. System lists the bins at the point with waste type, capacity, fill status and status.<br>2. Officer clicks **Add Bin**.<br>3. Officer selects a waste type (paper, plastic, metal, glass, e-waste, general) and enters the capacity in litres.<br>4. Officer clicks **Save**.<br>5. System saves the bin as Active with fill status Empty and generates a unique QR code for it (FR-11).<br>6. Officer downloads or prints the QR code to stick on the bin. |
| | Postconditions | The bin is active at the point, and scanning its QR code opens the report form with the bin already selected (UC-07). |
| Alternative flows and exceptions | | **A1 Edit:** officer changes the capacity or sets the fill status by hand, for example after a check on site.<br>**A2 Deactivate:** officer deactivates a removed bin. Its QR code then shows a message that the bin is no longer in use. Bins are deactivated, not deleted.<br>**A3 Reprint QR code:** officer opens a bin and downloads its existing QR code again. The code itself does not change.<br>**E1 Invalid capacity:** a capacity of zero or less is rejected.<br>**E2 Missing waste type:** system highlights the field and does not save. |
| Non-functional requirements | | NFR-03, NFR-09 |

#### 3.2.7 UC-07 Submit Waste Report

*Table 3.9: Use case description: UC-07 Submit Waste Report*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-07** |
| Actors | | Student/Staff |
| Trigger | | User clicks **Report a Problem**, or scans a bin's QR code. |
| Preconditions | | User is logged in (UC-01). At least one active recycling point exists. |
| Normal Flow | Description | 1. System shows the report form. If opened from a QR code, the point and bin are pre-filled.<br>2. User selects the recycling point and, optionally, the bin.<br>3. User selects a category and types a short description (max 500 characters).<br>4. User optionally attaches a photo.<br>5. User clicks **Submit**.<br>6. System validates the input, saves the report with status Submitted and a timestamp, and shows a reference number.<br>7. System notifies officers of the new report (include: Send Notification). |
| | Postconditions | A new report exists with status Submitted and appears in the reporter's My Reports and the officer's review queue. |
| Alternative flows and exceptions | | **A1 Possible duplicate:** at step 5, if an open report for the same bin and category exists from the last 24 hours, the system shows it and asks "Submit anyway?" The user can cancel or continue (FR-18).<br>**E1 Invalid photo:** if the file is not JPG/PNG or is over 5 MB, the system rejects it and keeps the other fields filled in.<br>**E2 Missing fields:** system highlights the missing point or category and does not submit. |
| Non-functional requirements | | NFR-03, NFR-04, NFR-05, NFR-07, NFR-08, NFR-09 |

#### 3.2.8 UC-08 Track Report Status

*Table 3.10: Use case description: UC-08 Track Report Status*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-08** |
| Actors | | Student/Staff |
| Trigger | | User clicks **My Reports** from the main menu, or clicks a report status notification. |
| Preconditions | | User is logged in (UC-01). |
| Normal Flow | Description | 1. User opens the **My Reports** page.<br>2. System retrieves and displays all reports submitted by the logged-in user, sorted by submission date (newest first).<br>3. User selects a report to view detailed information.<br>4. System displays the report details, category, optional photo, current status, officer assignment, and complete status transition timeline (STATUS_LOG).<br>5. System displays total reward points earned by the user and current leaderboard standing (OPT-01). |
| | Postconditions | User has viewed report status, history, and reward points progress. |
| Alternative flows and exceptions | | **A1 No reports submitted:** at step 2, if the user has no submitted reports, the system displays an empty state with a shortcut button to **Report a Problem**.<br>**E1 Unauthorized access:** at step 3, if a user attempts to access a report belonging to another user, the system denies access and shows an error message. |
| Non-functional requirements | | NFR-05, NFR-08, NFR-09 |

#### 3.2.9 UC-09 Manage Collection Schedules

*Table 3.11: Use case description: UC-09 Manage Collection Schedules*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-09** |
| Actors | | Sustainability Officer |
| Trigger | | Officer opens **Schedules** from the dashboard. |
| Preconditions | | Officer is logged in (UC-01). At least one active recycling point exists, with an active bin of the waste type to be scheduled. |
| Normal Flow | Description | 1. System lists the existing schedules with point, waste type, days, time slot and status.<br>2. Officer clicks **Add Schedule**.<br>3. Officer selects a recycling point and a waste type.<br>4. Officer selects one or more days of the week and a time slot.<br>5. Officer clicks **Save**.<br>6. System validates the input, saves the schedule and its days, and shows it in the list as Active.<br>7. System generates collection tasks from the schedule on the chosen days (FR-20). |
| | Postconditions | An active schedule exists, and collection tasks for it are generated automatically on the chosen days. |
| Alternative flows and exceptions | | **A1 Edit:** officer selects a schedule and changes the days, time slot or waste type. The change applies to tasks not yet generated, not to existing ones.<br>**A2 Deactivate:** officer deactivates a schedule. No new tasks are generated from it, but existing tasks and records are kept. Schedules are deactivated, not deleted.<br>**E1 No day selected:** system highlights the field and does not save.<br>**E2 Duplicate schedule:** if the same point, waste type, day and time already exist, the system rejects it and shows a message.<br>**E3 Point inactive or no bin of that waste type:** system shows an error and does not save. |
| Non-functional requirements | | NFR-03, NFR-09 |

#### 3.2.10 UC-10 Assign Collection Tasks

*Table 3.12: Use case description: UC-10 Assign Collection Tasks*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-10** |
| Actors | | Sustainability Officer |
| Trigger | | Officer opens **Task Assignment** for a date. |
| Preconditions | | Officer is logged in. Unassigned tasks exist for that date (generated from schedules by FR-20 or created from reports in UC-13). At least one worker is active. |
| Normal Flow | Description | 1. System shows unassigned tasks for the date, with point, waste type, priority and time slot, and the list of active workers with how many tasks each already has.<br>2. Officer selects one or more tasks and a worker.<br>3. Officer clicks **Assign**.<br>4. System saves the assignment, sets task status to Assigned, and notifies the worker (include: Send Notification). |
| | Postconditions | Selected tasks are assigned to the worker and appear in the worker's task list (UC-11). |
| Alternative flows and exceptions | | **A1 Reassign:** officer selects a task that is Missed, or Assigned but not yet In Progress, and picks another worker. The system notifies both workers.<br>**E1 Task already started:** system blocks reassignment of tasks In Progress or Completed.<br>**E2 Worker deactivated:** system hides inactive workers and flags their open tasks as unassigned. |
| Non-functional requirements | | NFR-03, NFR-05, NFR-06, NFR-09 |

#### 3.2.11 UC-11 View Assigned Tasks

*Table 3.13: Use case description: UC-11 View Assigned Tasks*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-11** |
| Actors | | Collection Worker |
| Trigger | | Worker logs in (**Today's Tasks** is the worker's home page) or opens **Upcoming Tasks**. |
| Preconditions | | Worker is logged in (UC-01) and has an active account. |
| Normal Flow | Description | 1. System shows the worker's assigned tasks for today, sorted by time slot and then priority.<br>2. Each task shows the recycling point, waste type, time slot, source (scheduled, or from a report), priority and current status.<br>3. Worker selects a task.<br>4. System opens the task details, where the worker can update the task and record the collection (UC-12). |
| | Postconditions | The worker has seen their assigned tasks. No data is changed. |
| Alternative flows and exceptions | | **A1 No tasks:** system shows a message that no tasks are assigned for today.<br>**A2 Upcoming tasks:** worker opens **Upcoming Tasks** and sees tasks assigned for the next 7 days (FR-22).<br>**A3 Suggested order (OPT-04):** worker taps **Suggest visiting order** and the system lists today's open tasks in a suggested order based on the recycling points' locations. The order is only a suggestion and does not change any task.<br>**E1 Task reassigned or changed meanwhile:** when the worker refreshes, the system shows the latest list, and a task reassigned to someone else no longer appears. |
| Non-functional requirements | | NFR-05, NFR-06, NFR-08 |

#### 3.2.12 UC-12 Update Task and Record Collection

*Table 3.14: Use case description: UC-12 Update Task and Record Collection*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-12** |
| Actors | | Collection Worker |
| Trigger | | Worker arrives at a recycling point and opens the task from **Today's Tasks**. |
| Preconditions | | Worker is logged in. The task is assigned to this worker and its status is Assigned or In Progress. |
| Normal Flow | Description | 1. Worker taps **Start**. System sets status to In Progress and records the start time.<br>2. System lists the bins covered by the task.<br>3. For each bin, the worker enters the weight collected (kg) and the bin's fill status after collection.<br>4. Worker taps **Complete**.<br>5. System saves all weight records and bin updates in one transaction, sets the task to Completed with a timestamp, and, if the task came from a report, sets that report to Resolved (FR-25).<br>6. System notifies the officer and, where relevant, the reporter and users who follow the point (OPT-02). |
| | Postconditions | Collection records exist for each bin, bin fill status is updated, and the task is Completed. |
| Alternative flows and exceptions | | **A1 Bin damaged:** at step 3 the worker sets status Damaged and adds a note; the system creates a High priority report for the officer.<br>**A2 Missed:** worker cannot complete (for example area locked) and selects **Missed** with a reason. The task keeps status Missed and appears in the officer's Task Assignment list to be reassigned.<br>**E1 Invalid weight:** weight less than 0 or above 500 kg is rejected.<br>**E2 Connection lost:** nothing is saved until step 5 succeeds; the form keeps the entered values for retry (NFR-10). |
| Non-functional requirements | | NFR-03, NFR-05, NFR-08, NFR-09, NFR-10 |

#### 3.2.13 UC-13 Review and Resolve Reports

*Table 3.15: Use case description: UC-13 Review and Resolve Reports*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-13** |
| Actors | | Sustainability Officer |
| Trigger | | Officer opens the **Reports** queue, or clicks a new-report notification. |
| Preconditions | | Officer is logged in. At least one report has status Submitted or Under Review. |
| Normal Flow | Description | 1. System lists open reports, newest and highest priority first.<br>2. Officer opens a report and sees details, photo and the bin's recent history.<br>3. Officer sets status to Under Review and sets priority.<br>4. Officer chooses **Create Collection Task**.<br>5. System creates a task linked to the report and point, sets the report to Assigned once the task is assigned (UC-10), and notifies the reporter. For a Full Bin report that names a bin, the system sets that bin to Full. |
| | Postconditions | Report has a priority and a linked task, and the status change is logged with officer and time. |
| Alternative flows and exceptions | | **A1 Resolve directly:** at step 4 the officer marks the report Resolved with a note (for example the bin was already emptied). The note is saved in STATUS_LOG.<br>**A2 Duplicate:** officer selects the original report; the system sets status Duplicate and links the two. The report is kept, not deleted (FR-17).<br>**A3 Reject:** officer rejects with a reason (for example not on campus), which is saved in STATUS_LOG. Reporter is notified.<br>**E1 Report already handled:** if another officer changed the report meanwhile, the system shows the latest status and asks the officer to reload. |
| Non-functional requirements | | NFR-03, NFR-06, NFR-09 |

#### 3.2.14 UC-14 View Performance Dashboard

*Table 3.16: Use case description: UC-14 View Performance Dashboard*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-14** |
| Actors | | Sustainability Officer |
| Trigger | | Officer logs in (the dashboard is their home page) or clicks **Dashboard**. |
| Preconditions | | User is logged in (UC-01) as a Sustainability Officer. |
| Normal Flow | Description | 1. System shows the dashboard for the current month by default.<br>2. System shows the total weight collected by waste type and by recycling point (FR-26).<br>3. System shows the number of open reports, the overdue tasks, and the average time to resolve a report (FR-27).<br>4. User picks a different date range.<br>5. System recalculates and redraws all figures for that range. |
| | Postconditions | The user has seen the performance figures for the chosen range. No data is changed. |
| Alternative flows and exceptions | | **A1 Trend analysis (OPT-03):** user views the trend panel on the dashboard. The system shows weekly and monthly charts of weight by waste type and flags any point whose weekly weight is more than 30% above its 4-week average.<br>**A2 Drill down:** user clicks an overdue task or an open report and the system opens it (UC-10 or UC-13).<br>**A3 Export:** user clicks **Export** (extend: UC-15).<br>**E1 No data in range:** system shows zero totals and a message that no collections were recorded.<br>**E2 Invalid range:** if the start date is after the end date, the system shows an error and keeps the previous range. |
| Non-functional requirements | | NFR-05, NFR-08 |

#### 3.2.15 UC-15 Generate Performance Report

*Table 3.17: Use case description: UC-15 Generate Performance Report*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-15** |
| Actors | | Sustainability Officer |
| Trigger | | Officer clicks **Export** on the dashboard (extends UC-14). |
| Preconditions | | Officer is logged in (UC-01) and is viewing the dashboard. |
| Normal Flow | Description | 1. System asks for the month to report on and the format (PDF or CSV).<br>2. Officer picks the month and format and clicks **Generate**.<br>3. System collects the weight collected by waste type and point, the number of tasks completed and missed, and the report figures for that month.<br>4. System creates the file and the browser downloads it. |
| | Postconditions | The officer has a monthly performance report file. No data in the system is changed. |
| Alternative flows and exceptions | | **A1 Current month:** if the officer picks the current month, the report covers the 1st up to today and its title says it is partial.<br>**E1 No data for the month:** system still creates the file, with zero totals and a note that no collections were recorded.<br>**E2 Generation fails:** system shows an error and asks the officer to try again. No partial file is downloaded. |
| Non-functional requirements | | NFR-03, NFR-05 |

#### 3.2.16 UC-16 View Notifications

*Table 3.18: Use case description: UC-16 View Notifications*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-16** |
| Actors | | Student/Staff, Collection Worker, Sustainability Officer, Administrator |
| Trigger | | User clicks the bell icon in the top bar, which shows the number of unread notifications. |
| Preconditions | | User is logged in (UC-01). |
| Normal Flow | Description | 1. System lists the user's notifications, newest first, with unread ones highlighted.<br>2. User clicks a notification.<br>3. System marks it as read and opens the related item: a report for a reporter or officer (UC-08 or UC-13), or a task for a worker (UC-11). A followed-point notification opens that point (UC-18).<br>4. System lowers the unread count on the bell icon. |
| | Postconditions | The opened notification is marked as read (FR-30). |
| Alternative flows and exceptions | | **A1 Mark all as read:** user clicks **Mark all as read** and the system sets every notification to read.<br>**A2 No notifications:** system shows a message that there is nothing new.<br>**A3 Escalation notice (officers):** an officer sees a notification for a High priority report that has had no action for 4 working hours (FR-31) and opens it to review the report.<br>**E1 Item no longer available:** if the linked report or task has been reassigned away from the user, the system shows a message and only marks the notification as read. |
| Non-functional requirements | | NFR-06, NFR-08 |

#### 3.2.17 UC-17 Monitor System Usage

*Table 3.19: Use case description: UC-17 Monitor System Usage*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-17** |
| Actors | | Administrator |
| Trigger | | Administrator clicks **System Usage** in the main menu. |
| Preconditions | | Administrator is logged in (UC-01). |
| Normal Flow | Description | 1. System shows the usage summary for the current month by default.<br>2. System shows the number of user accounts by role and by status.<br>3. System shows the new registrations, users who logged in, reports submitted and tasks completed in the date range (FR-32).<br>4. Administrator picks a different date range.<br>5. System recalculates the date range figures. |
| | Postconditions | The administrator has seen how much the system is used. No data is changed. |
| Alternative flows and exceptions | | **A1 Manage accounts:** administrator clicks an account count and the system opens User Management filtered to it (UC-04).<br>**E1 No activity in range:** system shows zero totals and a message that there was no activity.<br>**E2 Invalid range:** if the start date is after the end date, the system shows an error and keeps the previous range. |
| Non-functional requirements | | NFR-03, NFR-08 |

#### 3.2.18 UC-18 View Recycling Points and Map

*Table 3.20: Use case description: UC-18 View Recycling Points and Map*

| Field | | Details |
|---|---|---|
| **Use Case ID** | | **UC-18** |
| Actors | | Student/Staff, Collection Worker, Sustainability Officer, Administrator |
| Trigger | | User clicks **Recycling Points** or **Map** in the menu. |
| Preconditions | | User is logged in (UC-01). |
| Normal Flow | Description | 1. System lists the active recycling points with their location and accepted waste types (FR-12).<br>2. User opens the campus map.<br>3. System shows each point on the map, colour-coded by bin status.<br>4. User selects a point.<br>5. System shows the point's bins, accepted waste types and today's collection status (Scheduled, In Progress or Collected). |
| | Postconditions | The user has seen the point's details. No data changes unless the user follows or unfollows a point. |
| Alternative flows and exceptions | | **A1 Follow a point:** at step 5 the user clicks **Follow**. System saves the follow and notifies the user when the point is collected (FR-29). Clicking again removes the follow.<br>**A2 Report a problem:** at step 5 the user clicks **Report problem** and the report form opens with the point filled in (UC-07, Student/Staff only).<br>**E1 No active points:** system shows a message instead of the list.<br>**E2 Map cannot load:** system keeps showing the list, which holds the same information. |
| Non-functional requirements | | NFR-08 |

---

## 4 Logical Database Design

### 4.1 ERD

![Entity relationship diagram for EcoBin MMU](diagrams/erd-diagram.png)

*Figure 4.1: Entity relationship diagram*

The entities and relationships in Figure 4.1 are described in Tables 4.1 to 4.3.

The diagram uses crow's-foot notation, with a key at the bottom. Columns of type `enum` accept only these values:

*Table 4.1: Allowed values of enumerated columns*

| Column | Allowed values |
|---|---|
| `USER.role` | STUDENT_STAFF, WORKER, OFFICER, ADMIN |
| `USER.status` | PENDING, ACTIVE, LOCKED, INACTIVE |
| `waste_type` (BIN, COLLECTION_SCHEDULE, COLLECTION_TASK) | PAPER, PLASTIC, METAL, GLASS, EWASTE, GENERAL |
| `BIN.fill_status`, `COLLECTION_RECORD.fill_status_after` | EMPTY, HALF, FULL, OVERFLOWING, DAMAGED |
| `WASTE_REPORT.category` | FULL_BIN, OVERFLOW, DAMAGED_BIN, CONTAMINATION, ILLEGAL_DUMPING, OTHER |
| `priority` (WASTE_REPORT, COLLECTION_TASK) | LOW, MEDIUM, HIGH |
| `WASTE_REPORT.status` | SUBMITTED, UNDER_REVIEW, ASSIGNED, RESOLVED, REJECTED, DUPLICATE |
| `COLLECTION_TASK.status` | UNASSIGNED, ASSIGNED, IN_PROGRESS, COMPLETED, MISSED |
| `SCHEDULE_DAY.day_of_week` | MON, TUE, WED, THU, FRI, SAT |

### 4.2 Entities

*Table 4.2: Entities*

| Entity | Description |
|---|---|
| USER | Every person who uses the system. A single table with a `role` column is used instead of separate tables per actor, because all roles share the same login fields and the role-specific data is small. Email is unique. `locked_until` supports the login lockout (FR-04); the token hash columns support email verification (FR-02) and password reset (FR-05). |
| LOGIN_LOG | One row for each successful login (UC-01). Used to count the users who logged in during a date range (FR-32), which a single last-login column could not do for past periods. |
| RECYCLING_POINT | A physical location on campus where one or more bins are placed. Points are deactivated, not deleted, so that old reports and records stay valid. |
| POINT_FOLLOW | A point that a user follows on the campus map (OPT-02), so they are notified when it is collected. The key is `user_id` + `point_id`, so a user follows a point only once; unfollowing removes the row. |
| BIN | A single container at a point for one waste type. A point can have zero or more bins (1:M, optional), since a new point is saved before its bins are added. `fill_status` is the latest known status. `qr_code` is unique and used by FR-11. |
| WASTE_REPORT | A problem raised about a point, and optionally a specific bin, by a student or staff member, or by the system for a worker who marks a bin Damaged (UC-12 A1); that worker is recorded as the reporter. `duplicate_of_id` is a self-reference used when the report is closed as a duplicate. Reports are never deleted (FR-17). |
| COLLECTION_SCHEDULE | A recurring plan to collect a waste type at a point in a time slot. Created by an officer. |
| SCHEDULE_DAY | The days a schedule runs, one row per day (for example two rows, MON and THU). Kept as a separate table so that `days_of_week` is not stored as a comma list, which would break first normal form and make the daily task query harder. |
| COLLECTION_TASK | A single job for one point on one date. It comes either from a schedule (`schedule_id`) or from a report (`report_id`), and at least one of these must be set. A report creates at most one task (1:0..1). `worker_id` is empty until assigned, so a task has zero or one worker. `waste_type` limits which bins at the point the task covers; if empty, the task covers every active bin at the point. |
| COLLECTION_RECORD | The weight collected from one bin during one task. This is the main source for the performance reports in M5. One task produces many records, at most one per bin (`task_id` + `bin_id` unique). |
| NOTIFICATION | A message to one user about a status change or assignment, shown in-app and optionally emailed. |
| REWARD_TRANSACTION | Points given to a user (OPT-01). One row per award, for a report that ends Resolved (at most one award per report). A user's total and the leaderboard are worked out by summing this table, so there is no separate points column to keep in sync. |
| STATUS_LOG | Audit trail of every status change on reports and tasks, with who made it and when (NFR-09). Used to compute average resolution time (FR-27). It has two nullable foreign keys, `report_id` and `task_id`, with exactly one set, so the database can enforce that every log row points to a real record. `note` holds the text given with a change, such as a rejection reason. |

**Relationships**

*Table 4.3: Relationships and their reasons*

| Relationship | Cardinality | Reason |
|---|---|---|
| USER earns REWARD_TRANSACTION | 1 to 0..M | A new user has no points; every award belongs to one user. |
| USER receives NOTIFICATION | 1 to 0..M | Each notification is addressed to one user. |
| USER logs in LOGIN_LOG | 1 to 0..M | An account that has never logged in has no rows. |
| USER submits WASTE_REPORT | 1 to 0..M | Every report has one reporter. |
| USER makes change STATUS_LOG | 1 to 0..M | Every status change records who made it (NFR-09). |
| USER creates COLLECTION_SCHEDULE | 1 to 0..M | Every schedule records the officer who created it. |
| USER is assigned COLLECTION_TASK | 0..1 to 0..M | A task has no worker until it is assigned. |
| USER follows POINT_FOLLOW | 1 to 0..M | Following is optional. POINT_FOLLOW resolves the many-to-many link between users and points. |
| RECYCLING_POINT is followed in POINT_FOLLOW | 1 to 0..M | A point may have no followers. |
| RECYCLING_POINT contains BIN | 1 to 0..M | A point is saved before its bins are added. |
| RECYCLING_POINT is location of WASTE_REPORT | 1 to 0..M | Every report names a point. |
| RECYCLING_POINT is collected in COLLECTION_TASK | 1 to 0..M | Every task is for one point. |
| RECYCLING_POINT has COLLECTION_SCHEDULE | 1 to 0..M | A schedule is for one point; a point may have none. |
| BIN is subject of WASTE_REPORT | 0..1 to 0..M | A report may concern the whole point, not one bin. |
| BIN has COLLECTION_RECORD | 1 to 0..M | Each weight is recorded for one bin. |
| WASTE_REPORT is duplicate of WASTE_REPORT | 0..1 to 0..M | Only duplicates point to an original, which may have several. |
| WASTE_REPORT creates COLLECTION_TASK | 0..1 to 0..1 | A report creates at most one task, and scheduled tasks have no report. |
| WASTE_REPORT awards REWARD_TRANSACTION | 1 to 0..1 | A report earns points at most once, and only when resolved. |
| WASTE_REPORT has history STATUS_LOG | 0..1 to 0..M | A log row belongs to a report or a task, not both. |
| COLLECTION_TASK has history STATUS_LOG | 0..1 to 0..M | A log row belongs to a report or a task, not both. |
| COLLECTION_TASK produces COLLECTION_RECORD | 1 to 0..M | Records exist only after collection. |
| COLLECTION_SCHEDULE generates COLLECTION_TASK | 0..1 to 0..M | Tasks created from reports have no schedule. |
| COLLECTION_SCHEDULE runs on SCHEDULE_DAY | 1 to 1..M | A schedule needs at least one day. |

**Data assumptions and constraints**
- Primary keys are auto-increment integers, except SCHEDULE_DAY and POINT_FOLLOW, which use two-column keys. Foreign keys use `ON DELETE RESTRICT`, because the design deactivates records instead of deleting them; the one exception to deactivating is that a POINT_FOLLOW row is deleted on unfollow.
- `CHECK (schedule_id IS NOT NULL OR report_id IS NOT NULL)` on COLLECTION_TASK.
- `CHECK ((report_id IS NULL) <> (task_id IS NULL))` on STATUS_LOG, so exactly one is set.
- `CHECK (weight_kg >= 0 AND weight_kg <= 500)` on COLLECTION_RECORD.
- `bin_id` on WASTE_REPORT must belong to the same `point_id` (enforced in the application layer).
- The tables are in third normal form, with one deliberate exception. `point_id` on WASTE_REPORT can be derived when `bin_id` is set, and on COLLECTION_TASK from its schedule or report. It is kept because the bin is optional and a task has two possible sources, so every row can be found by point directly. The application layer keeps the values consistent.
- `waste_type` on COLLECTION_TASK is copied from the schedule on purpose, so that editing a schedule does not change tasks already generated (UC-09 A1).
- Report and task totals are calculated by query, not stored, so they cannot go out of sync.

---

## 5 High-level System Architecture

EcoBin MMU uses a three-tier architecture (Figure 5.1), a form of the layered architectural style (Pressman and Maxim, 2020): a React single-page application, a Node.js/Express REST API split into one module per subsystem, and a SQLite database.

![System architecture diagram for EcoBin MMU](diagrams/architecture-diagram.png)

*Figure 5.1: System architecture*

**Subsystem ownership and interaction**

*Table 5.1: Subsystem ownership and interaction*

| Subsystem | Owner | Provides | Uses |
|---|---|---|---|
| M1 User Management | Adam | Login, token issue and check, role guard used by all other modules, system usage summary | Email service; reads report and task counts from M3 and M4 |
| M2 Recycling Point and Bin Management | Tian Yang | Point and bin data, QR codes, bin status updates | M1 (auth) |
| M3 Waste Reporting | Aidan | Report create/review/close; "create task from report" call to M4 | M1, M2 (point/bin lookup), M4, M5 notifications |
| M4 Collection Scheduling and Assignment | Hafiy | Schedules, task generation, assignment, collection records; "resolve report" call to M3 | M1, M2 (bin list, fill status), M3, M5 notifications |
| M5 Reporting (dashboard and export) | Tian Yang | Dashboard queries, PDF/CSV export | Reads data from M2 to M4 |
| M5 Notifications | Adam | Notification creation, in-app list, email sending, 4-hour escalation job | Events from M3 and M4; followed points (OPT-02); email service |
| Level 5: OPT-01 Rewards | Aidan | Award points when a report is resolved, leaderboard | M3 events |
| Level 5: OPT-02 Campus Map and Status Tracking | Adam | Map page with points, bin fill status and today's collection status | Reads M2 (points, bins) and M4 (tasks); saves followed points, which M5 Notifications reads |
| Level 5: OPT-03 Trend Analysis | Tian Yang | Weekly/monthly trend charts, spike flags | Reads collection records (M4) |
| Level 5: OPT-04 Route Optimisation | Hafiy | Suggested visiting order for a worker's daily tasks | Point coordinates (M2), tasks (M4) |

**Main interfaces**

The React client calls the API over HTTPS with JSON. Every route except registration, verification, login and password reset needs a session token. Routes marked *planned* are designed and will be built in Part II.

*Table 5.2: Main API interfaces*

| Module | Routes | Use cases |
|---|---|---|
| M1 | `POST /api/auth/register`, `/verify`, `/login`, `/request-reset`, `/reset-password` | UC-01, UC-02 |
| M1 | `GET`, `PATCH /api/users/me` | UC-03 |
| M1 | `GET`, `POST /api/users`; `PATCH /api/users/:id/role`, `/:id/status`; `GET /api/users/workers` | UC-04, UC-10 |
| M1 | System usage summary (*planned*) | UC-17 |
| M2 | `GET`, `POST /api/points`; `PUT`, `DELETE /api/points/:id` (DELETE deactivates) | UC-05, UC-18 |
| M2 | `GET /api/points/:id/bins`; `POST /api/points/:pointId/bins`; `PUT`, `DELETE /api/points/bins/:binId`; `GET /api/points/bins/qr/:qrCode` | UC-06, UC-07 |
| M3 | `GET`, `POST /api/reports`; `GET /api/reports/:id/history` | UC-07, UC-08 |
| M3 | `PATCH /api/reports/:id/priority`, `/resolve`, `/reject`, `/mark-duplicate`; `POST /api/reports/:id/convert-to-task` | UC-13 |
| M3 (OPT-01) | `GET /api/reports/leaderboard` | UC-08 |
| M4 | `GET`, `POST /api/scheduling/schedules`; `DELETE /api/scheduling/schedules/:id` (deactivates); schedule editing (*planned*) | UC-09 |
| M4 | `POST /api/scheduling/tasks/generate`; `PATCH /api/scheduling/tasks/:id/assign` | UC-09, UC-10 |
| M4 | `GET /api/scheduling/tasks`, `/tasks/suggested-order` (OPT-04); `PATCH /tasks/:id/start`, `/miss`; `POST /tasks/:id/complete` | UC-11, UC-12 |
| M5 | `GET /api/reporting/dashboard`, `/trends` (OPT-03), `/export.csv`; PDF export (*planned*) | UC-14, UC-15 |
| M5 | `GET /api/reporting/notifications`; `PATCH /api/reporting/notifications/:id/read`; `POST /api/reporting/escalate`; mark all as read (*planned*) | UC-16 |
| Map (OPT-02) | `GET /api/map`; follow and unfollow a point (*planned*) | UC-18 |

**Design rationale**
- **Three tiers** keep the UI separate from business rules and data, so each member can work on their module's API and pages without touching other modules' code.
- **One backend module per subsystem** matches module ownership, which makes individual contribution clear for the Part II oral defence and keeps merge conflicts small.
- **REST with JSON** is simple to test with Postman and to call from React.
- **Notifications go through M5 only.** Other modules raise an event (for example `report.statusChanged`) and M5 decides who to notify, so notification logic is in one place.
- **Shared data access layer** enforces parameterised queries (NFR-03) and lets the transaction for task completion (NFR-10) be handled in one place.
- **Daily backup** (NFR-10): the scheduler job copies the SQLite database file to a dated backup file once a day.
- **Stack choice** (React, Express, SQLite) is from the permitted list. SQLite stores the whole database in one file with no separate server to install, so every member can run the project on their own laptop.

---

## 6 Preliminary User Interface Design

**Navigation flow**

The flow (Figures 6.1 to 6.5) is split by role so that each part stays readable. After logging in, every role can also open **Notifications** and **Profile** from any page.

*Log in and registration:*

```mermaid
flowchart LR
    R[Register] --> L[Login]
    FP[Forgot Password] --> L
    L -->|Student/Staff| S1[My Reports]
    L -->|Worker| W1[Today's Tasks]
    L -->|Officer| O1[Dashboard]
    L -->|Admin| A1[User Management]
```

*Figure 6.1: Navigation flow: Log in and registration*

*Student/Staff:*

```mermaid
flowchart LR
    S1[My Reports] --> S2[Report a Problem]
    S1 --> S3[Report Detail]
    S1 --> S4[Recycling Points]
    S1 --> S5[Leaderboard]
    S4 --> MAP[Campus Map]
    QR[Scan bin QR code] --> S2
```

*Figure 6.2: Navigation flow: Student/Staff*

*Collection Worker:*

```mermaid
flowchart LR
    W1[Today's Tasks] --> W2[Task Detail and Record Collection]
    W1 --> W3[Upcoming Tasks]
    W1 --> W4[Recycling Points] --> MAP[Campus Map]
```

*Figure 6.3: Navigation flow: Collection Worker*

*Sustainability Officer:*

```mermaid
flowchart LR
    O1[Dashboard] --> O2[Reports Queue] --> O3[Report Review]
    O1 --> O4[Task Assignment]
    O1 --> O5[Points and Bins]
    O1 --> O6[Schedules]
    O1 --> O7[Performance Report Export]
    O1 --> MAP[Campus Map]
```

*Figure 6.4: Navigation flow: Sustainability Officer*

*Administrator:*

```mermaid
flowchart LR
    A1[User Management] --> A2[System Usage]
    A1 --> MAP[Campus Map]
```

*Figure 6.5: Navigation flow: Administrator*

The wireframes below are low-fidelity: they fix layout, content and behaviour, not colours or final styling. Numbered blue markers link each part of a screen to the note beside it, and the notes refer back to the requirements and use case flows they come from. Wireframes 5 and 6 cover the officer side of M4, so every M4 use case (UC-09 to UC-12) has a screen design. Wireframes 7 and 8 cover the student screens for tracking reports (UC-08) and rewards (OPT-01). Wireframes 9 to 15 cover the remaining screens in the navigation flow: log in and registration, user management, the campus map, recycling points and bins, notifications, system usage, and the user's own profile. Each screen is drawn twice: once in a laptop browser and once on an iPhone (390 × 844), because students, officers and workers may use either. The Recycling Points list (UC-18) has no separate wireframe: it is the list view opened from Wireframe 11 and shows the same point, bin and collection details as text.

**Wireframe 1: Report a Problem (UC-07, Student/Staff)**

*Laptop:*

![Wireframe 1: Report a Problem, laptop](wireframes/wf1-report-a-problem-laptop.png)

*Figure 6.6: Wireframe 1: Report a Problem, laptop*

*iPhone:*

![Wireframe 1: Report a Problem, iPhone](wireframes/wf1-report-a-problem-iphone.png)

*Figure 6.7: Wireframe 1: Report a Problem, iPhone*

**Wireframe 2: Reports Queue and Review (UC-13, Officer)**

*Laptop:*

![Wireframe 2: Reports Queue and Review, laptop](wireframes/wf2-reports-queue-laptop.png)

*Figure 6.8: Wireframe 2: Reports Queue and Review, laptop*

*iPhone:*

![Wireframe 2: Reports Queue and Review, iPhone](wireframes/wf2-reports-queue-iphone.png)

*Figure 6.9: Wireframe 2: Reports Queue and Review, iPhone*

**Wireframe 3: Today's Tasks and Record Collection (UC-11, UC-12, OPT-04, Worker)**

*Laptop:*

![Wireframe 3: Today's Tasks and Record Collection, laptop](wireframes/wf3-todays-tasks-laptop.png)

*Figure 6.10: Wireframe 3: Today's Tasks and Record Collection, laptop*

*iPhone:*

![Wireframe 3: Today's Tasks and Record Collection, iPhone](wireframes/wf3-todays-tasks-iphone.png)

*Figure 6.11: Wireframe 3: Today's Tasks and Record Collection, iPhone*

**Wireframe 4: Performance Dashboard (UC-14, UC-15, OPT-03, Officer)**

*Laptop:*

![Wireframe 4: Performance Dashboard, laptop](wireframes/wf4-dashboard-laptop.png)

*Figure 6.12: Wireframe 4: Performance Dashboard, laptop*

*iPhone:*

![Wireframe 4: Performance Dashboard, iPhone](wireframes/wf4-dashboard-iphone.png)

*Figure 6.13: Wireframe 4: Performance Dashboard, iPhone*

**Wireframe 5: Collection Schedules (UC-09, Officer)**

*Laptop:*

![Wireframe 5: Collection Schedules, laptop](wireframes/wf5-schedules-laptop.png)

*Figure 6.14: Wireframe 5: Collection Schedules, laptop*

*iPhone:*

![Wireframe 5: Collection Schedules, iPhone](wireframes/wf5-schedules-iphone.png)

*Figure 6.15: Wireframe 5: Collection Schedules, iPhone*

**Wireframe 6: Task Assignment (UC-10, Officer)**

*Laptop:*

![Wireframe 6: Task Assignment, laptop](wireframes/wf6-task-assignment-laptop.png)

*Figure 6.16: Wireframe 6: Task Assignment, laptop*

*iPhone:*

![Wireframe 6: Task Assignment, iPhone](wireframes/wf6-task-assignment-iphone.png)

*Figure 6.17: Wireframe 6: Task Assignment, iPhone*

**Wireframe 7: My Reports and Report Detail (UC-08, OPT-01, Student/Staff)**

*Laptop:*

![Wireframe 7: My Reports and Report Detail, laptop](wireframes/wf7-my-reports-laptop.png)

*Figure 6.18: Wireframe 7: My Reports and Report Detail, laptop*

*iPhone:*

![Wireframe 7: My Reports and Report Detail, iPhone](wireframes/wf7-my-reports-iphone.png)

*Figure 6.19: Wireframe 7: My Reports and Report Detail, iPhone*

**Wireframe 8: Leaderboard (OPT-01, Student/Staff)**

*Laptop:*

![Wireframe 8: Leaderboard, laptop](wireframes/wf8-leaderboard-laptop.png)

*Figure 6.20: Wireframe 8: Leaderboard, laptop*

*iPhone:*

![Wireframe 8: Leaderboard, iPhone](wireframes/wf8-leaderboard-iphone.png)

*Figure 6.21: Wireframe 8: Leaderboard, iPhone*

**Wireframe 9: Log In, Register and Forgot Password (UC-01, UC-02, All users)**

*Laptop:*

![Wireframe 9: Log In, Register and Forgot Password, laptop](wireframes/wf9-login-register-laptop.png)

*Figure 6.22: Wireframe 9: Log In, Register and Forgot Password, laptop*

*iPhone:*

![Wireframe 9: Log In, Register and Forgot Password, iPhone](wireframes/wf9-login-register-iphone.png)

*Figure 6.23: Wireframe 9: Log In, Register and Forgot Password, iPhone*

**Wireframe 10: User Management (UC-04, Administrator)**

*Laptop:*

![Wireframe 10: User Management, laptop](wireframes/wf10-user-management-laptop.png)

*Figure 6.24: Wireframe 10: User Management, laptop*

*iPhone:*

![Wireframe 10: User Management, iPhone](wireframes/wf10-user-management-iphone.png)

*Figure 6.25: Wireframe 10: User Management, iPhone*

**Wireframe 11: Campus Map (UC-18, OPT-02, All users)**

*Laptop:*

![Wireframe 11: Campus Map, laptop](wireframes/wf11-campus-map-laptop.png)

*Figure 6.26: Wireframe 11: Campus Map, laptop*

*iPhone:*

![Wireframe 11: Campus Map, iPhone](wireframes/wf11-campus-map-iphone.png)

*Figure 6.27: Wireframe 11: Campus Map, iPhone*

**Wireframe 12: Recycling Points and Bins (UC-05, UC-06, Officer)**

*Laptop:*

![Wireframe 12: Recycling Points and Bins, laptop](wireframes/wf12-points-and-bins-laptop.png)

*Figure 6.28: Wireframe 12: Recycling Points and Bins, laptop*

*iPhone:*

![Wireframe 12: Recycling Points and Bins, iPhone](wireframes/wf12-points-and-bins-iphone.png)

*Figure 6.29: Wireframe 12: Recycling Points and Bins, iPhone*

**Wireframe 13: Notifications (UC-16, All users)**

*Laptop:*

![Wireframe 13: Notifications, laptop](wireframes/wf13-notifications-laptop.png)

*Figure 6.30: Wireframe 13: Notifications, laptop*

*iPhone:*

![Wireframe 13: Notifications, iPhone](wireframes/wf13-notifications-iphone.png)

*Figure 6.31: Wireframe 13: Notifications, iPhone*

**Wireframe 14: System Usage (UC-17, Administrator)**

*Laptop:*

![Wireframe 14: System Usage, laptop](wireframes/wf14-system-usage-laptop.png)

*Figure 6.32: Wireframe 14: System Usage, laptop*

*iPhone:*

![Wireframe 14: System Usage, iPhone](wireframes/wf14-system-usage-iphone.png)

*Figure 6.33: Wireframe 14: System Usage, iPhone*

**Wireframe 15: My Profile (UC-03, All users)**

*Laptop:*

![Wireframe 15: My Profile, laptop](wireframes/wf15-profile-laptop.png)

*Figure 6.34: Wireframe 15: My Profile, laptop*

*iPhone:*

![Wireframe 15: My Profile, iPhone](wireframes/wf15-profile-iphone.png)

*Figure 6.35: Wireframe 15: My Profile, iPhone*

*Table 6.1: Screens, use cases and owners*

| Screen | Use cases | Owner |
|---|---|---|
| Login, Register, Forgot Password, Profile | UC-01, UC-02, UC-03 | Adam |
| User Management | UC-04 | Adam |
| System Usage | UC-17 | Adam |
| Points and Bins | UC-05, UC-06 | Tian Yang |
| Recycling Points list | UC-18 | Tian Yang |
| Report a Problem, My Reports, Report Detail, Reports Queue, Report Review | UC-07, UC-08, UC-13 | Aidan |
| Schedules, Task Assignment, Today's Tasks, Task Detail | UC-09 to UC-12 | Hafiy |
| Dashboard, Export | UC-14, UC-15 | Tian Yang |
| Notifications | UC-16 | Adam |
| Campus Map (OPT-02) | UC-18 | Adam |
| Trend charts on Dashboard (OPT-03) | UC-14 | Tian Yang |
| Leaderboard, points on My Reports (OPT-01) | UC-08 | Aidan |
| Suggested order on Today's Tasks (OPT-04) | UC-11 | Hafiy |

> The wireframe source files are in `docs/wireframes/` as SVG, one `-laptop` and one `-iphone` file per screen. They can be dragged into Figma, where every box and label becomes an editable layer, and are regenerated with `python docs/wireframes/generate.py docs/wireframes`.

---

## 7 Traceability and Consistency

Table 7.1 links each requirement to its use case, data entity and screen.

*Table 7.1: Requirements traceability*

| Requirement | Use case | Data entity | Subsystem / screen |
|---|---|---|---|
| FR-01, FR-02 | UC-02 | USER | M1 / Register |
| FR-03, FR-04, FR-05 | UC-01 | USER, LOGIN_LOG | M1 / Login, Forgot Password |
| FR-06 | UC-03 | USER | M1 / Profile (Wireframe 15) |
| FR-07 | UC-04 | USER | M1 / User Management |
| FR-32 | UC-17 | USER, LOGIN_LOG, WASTE_REPORT, COLLECTION_TASK | M1 / System Usage |
| FR-08 | All | USER (role) | M1 middleware / all screens |
| FR-09 | UC-05 | RECYCLING_POINT | M2 / Points and Bins |
| FR-12 | UC-18 | RECYCLING_POINT, BIN | M2 / Recycling Points |
| FR-10, FR-11 | UC-06 | BIN | M2 / Points and Bins |
| FR-13, FR-18 | UC-07 | WASTE_REPORT, BIN, RECYCLING_POINT | M3 / Report a Problem |
| FR-14, FR-15 | UC-08 | WASTE_REPORT, STATUS_LOG | M3 / My Reports, Report Detail |
| FR-16, FR-17 | UC-13 | WASTE_REPORT, COLLECTION_TASK, STATUS_LOG | M3 / Reports Queue, Report Review |
| FR-19, FR-20 | UC-09 | COLLECTION_SCHEDULE, COLLECTION_TASK | M4 / Schedules, scheduler job |
| FR-21 | UC-10 | COLLECTION_TASK, USER | M4 / Task Assignment |
| FR-22 | UC-11 | COLLECTION_TASK | M4 / Today's Tasks |
| FR-23, FR-24, FR-25 | UC-12 | COLLECTION_TASK, COLLECTION_RECORD, BIN, WASTE_REPORT | M4 / Task Detail |
| FR-26, FR-27 | UC-14 | COLLECTION_RECORD, WASTE_REPORT, COLLECTION_TASK, STATUS_LOG | M5 / Dashboard |
| FR-28 | UC-15 | COLLECTION_RECORD | M5 / Export |
| FR-29, FR-30, FR-31 | UC-16, Send Notification | NOTIFICATION | M5 / Notifications, scheduler job |
| OPT-01 | UC-08, UC-12, UC-13 | REWARD_TRANSACTION, USER, WASTE_REPORT | M3 / My Reports, Leaderboard |
| OPT-02 | UC-18, UC-12 | RECYCLING_POINT, BIN, COLLECTION_TASK, POINT_FOLLOW, NOTIFICATION | Map (reads M2, M4) / Campus Map |
| OPT-03 | UC-14 | COLLECTION_RECORD | M5 / Dashboard trend chart |
| OPT-04 | UC-11 | COLLECTION_TASK, RECYCLING_POINT | M4 / Today's Tasks (suggested order) |
| NFR-01 | UC-01, UC-02, UC-03, UC-04 | USER | M1, data access layer |
| NFR-02 | UC-01 (applies to every logged-in use case) | USER | M1 auth middleware |
| NFR-03 | UC-01, UC-02, UC-03, UC-04, UC-05, UC-06, UC-07, UC-09, UC-10, UC-12, UC-13, UC-15, UC-17 | All entities written from user input | Middleware validation, data access layer |
| NFR-04 | UC-07 | WASTE_REPORT | M3 / Report a Problem |
| NFR-09, NFR-10 | UC-04, UC-05, UC-06, UC-07, UC-08, UC-09, UC-10, UC-12, UC-13 | STATUS_LOG, COLLECTION_RECORD | Data access layer |
| NFR-05 | UC-07, UC-08, UC-10, UC-11, UC-12, UC-14, UC-15 | WASTE_REPORT, COLLECTION_TASK, COLLECTION_RECORD | M3, M4, M5 / Report a Problem, Today's Tasks, Dashboard |
| NFR-06 | UC-10, UC-11, UC-13, UC-16, Send Notification | NOTIFICATION | M5 notifications / Notifications (bell icon) |
| NFR-07 | UC-07 | WASTE_REPORT | M3 / Report a Problem (Wireframe 1) |
| NFR-08 | UC-02, UC-03, UC-07, UC-08, UC-11, UC-12, UC-14, UC-16, UC-17, UC-18 | None (layout only) | Client / all screens (laptop and iPhone wireframes) |
| NFR-11 | All | All | Backend modules M1 to M5 and the shared data access layer (Section 5) |

**Consistency check**
- Every FR maps to at least one use case, one entity and one subsystem.
- Every NFR maps to at least one use case or subsystem. NFR-11 applies to the whole backend rather than to one use case.
- Every use case in the diagram appears in the actor table (2.2) and the traceability table.
- Every entity in the ERD is used by at least one FR.

**Open issues**
1. Agree on how to host the prototype for the demo (local machine or a free cloud host).

**Implementation priorities for Part II**
1. M1 authentication and role guard, plus the full database schema (Week 8). Every other module depends on these.
2. M2 points and bins (Week 8–9), needed before reports and schedules can be tested.
3. M3 reports and M4 schedules/tasks in parallel (Week 9–10).
4. M5 dashboard and notifications (Week 10–11).
5. Level 5 features (OPT-01 to OPT-04), each by its owner, once their Must requirements pass testing.

---

## 8 References

Agile Business Consortium (n.d.) *DSDM Agile Project Framework Handbook*. Available at: https://www.agilebusiness.org/wp-content/uploads/2026/05/DSDM-Agile-Project-Framework-Handbook.pdf (Accessed: 16 December 2026).

IEEE (1998) *IEEE Recommended Practice for Software Requirements Specifications* (IEEE Std 830-1998). New York: IEEE.

Mermaid (n.d.) *Mermaid: diagramming and charting tool*. Available at: https://mermaid.js.org/ (Accessed: 16 December 2026).

Multimedia University (2026) *CSE6214 Software Engineering Fundamentals: Project Description, November 2026 (Term 2630)*. Cyberjaya: Multimedia University.

Pressman, R.S. and Maxim, B.R. (2020) *Software Engineering: A Practitioner's Approach*. 9th edn. New York: McGraw-Hill Education.

Sommerville, I. (2016) *Software Engineering*. 10th edn. Harlow: Pearson.

uml-diagrams.org (n.d.) *UML Use Case Diagrams*. Available at: https://www.uml-diagrams.org/use-case-diagrams.html (Accessed: 18 November 2026).

---

## 9 Weekly Progress Monitoring

### AI Thought Partner Tracker — Week 2 (Adam)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 18/11/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Produce a first full draft of the Part I report for the TT6L project so the group has a starting structure to review and divide up. The group had not been formed yet, and I wanted something concrete to show the others instead of an empty template.

**2. What prompt(s) did you use?**
> "Draft me a report and push to GitHub as md file" (asked Claude to fill the Part I template for the TT6L Campus Recycling and Waste Collection Management System).<br>
> Follow-ups on the same day asked it to check the draft against the official template and project description, fix the ERD, and divide the work among four members.

**3. What did the AI tool say?**
> It produced a full draft covering scope, schedule, requirements, use cases, ERD, architecture, wireframes and traceability, with placeholder group members. When asked to check it, it found problems in its own draft: wrong ERD cardinalities, schedule days stored in one column (not 1NF), missing columns, and only three of the four Level 5 features from the brief.

**4. What did you think of the output?**
> The structure was useful because it followed the template section by section, so we could see the whole report at once. But the first version was not correct. The ERD had cardinality mistakes and a column that broke first normal form, and one Level 5 feature from the brief was missing. Some parts, like the background on how MMU handles bins today, are assumptions that still need checking with real users.

**5. What did you do with the output?**
> I kept the structure and used it to split the report and the modules between the four members, one actor and one Level 5 feature each. I fixed the ERD (SCHEDULE_DAY table, optional worker on a task, real foreign keys in STATUS_LOG) and added route optimisation (OPT-04). Every change is logged in the Revision History (versions 0.1 to 0.5). The background assumptions are listed in 2.3 and will be checked by the student survey. (Note added 24/12/2026: the survey was later dropped on 21/12/2026; see R7.)

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [ ] I feel like I learned more deeply by using AI
- [x] I want to get better at prompting
- [x] I had to do a lot of my own thinking
- [x] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
> The first draft looked finished, but it had mistakes I only found because I asked the AI to check it against the official documents. Next time I will give it the template and the brief at the start, not after.

### AI Thought Partner Tracker — Week 3 (Adam)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 25/11/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Pick the programming language and framework for the project, and set up a team Git workflow now that the group was formed. I used AI because the brief allows five different stacks and I wanted the trade-offs laid out before the group committed to one, and because I had not run pull requests in a team before.

**2. What prompt(s) did you use?**
> "What language should I use"<br>
> "What language and framework suitable for this project"<br>
> "What does it mean by open a pull request when ready in GitHub"

**3. What did the AI tool say?**
> It compared the five permitted stacks for our project and suggested Node.js with Express and React, because I already know React and SQL and one language for front and back end makes the modules easier to split. It said the group's skills matter more than which framework is "best", since everyone defends their own code in Week 13. For pull requests, it explained the branch, push, pull request, review and merge steps, and why this protects `main`.

**4. What did you think of the output?**
> The comparison table was clear and the advice to check the group's skills first was fair. It suggested MySQL or PostgreSQL for the database; the project ended up on SQLite instead, so every member can run it without installing a database server. The pull request explanation was easy to follow.

**5. What did you do with the output?**
> We chose React, Node.js with Express and SQLite (assumption D2 in 2.3). I set up the project skeleton early, in Week 3 instead of Week 8, and added an onboarding section to the README that tells each member to work on a branch named after them and their module and open a pull request into `main`. Hafiy's Part I update came in that way as PR #5.

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [x] I feel like I learned more deeply by using AI
- [ ] I want to get better at prompting
- [x] I had to do a lot of my own thinking
- [ ] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
> The AI gave options, but the final choice depended on what my teammates could build and defend, which only the group could decide.

### AI Thought Partner Tracker — Week 4 (Adam)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 02/12/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Review the backend code for bugs and security problems, then fix the serious ones. I used AI because I was not confident in the security side.

**2. What prompt(s) did you use?**
> The exact prompt was not saved. I asked Claude Code to review the backend code and fix the serious problems it found.

**3. What did the AI tool say?**
> The review found seven high-severity problems. The login token had a default secret, roles were not rechecked on each request, and task and report actions were missing ownership and status checks. The build also crashed because `schema.sql` was not copied.

**4. What did you think of the output?**
> It found problems I had missed.

**5. What did you do with the output?**
> I put the fixes in PR #3 and merged it on 16/12/2026. One fix broke `npm run dev` on Windows, and Hafiy corrected it on 19/12/2026.

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [x] I feel like I learned more deeply by using AI
- [ ] I want to get better at prompting
- [ ] I had to do a lot of my own thinking
- [ ] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
> I need to learn more about security.

### AI Thought Partner Tracker — Week 6 (Adam)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 16/12/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Check how much of Part I is finished, eleven days before the deadline. The report is over 900 lines with four people editing it, and I wanted a full check against the template and rubric instead of skimming it myself.

**2. What prompt(s) did you use?**
> "Checkup whats done in this project. Part 1 due next week"<br>
> "Are the report done"

**3. What did the AI tool say?**
> It listed what is done (all sections written, 7 full use case descriptions, ERD, architecture, wireframes) and what is missing: nine use cases with no description after an earlier merge removed the brief table, no requirements survey, no citation in 1.1, placeholders on the cover page, blank tracker entries, and diagrams that still need redrawing as images. It also warned that two open pull requests were based on old copies of the report and would undo newer work if merged as they are.

**4. What did you think of the output?**
> The check was useful. I had not noticed that the brief use case table had been lost in a merge, and that one gap affects the requirements marks. The warning about the old pull requests stopped me from merging them. It could only see what was on GitHub, so it could not tell me about work my teammates had not pushed yet.

**5. What did you do with the output?**
> I am using its list as the group's finishing plan, with an owner and date for each item before the 27/12/2026 deadline. I started with my own parts: this tracker, then the cover page and the brief use case table.

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [ ] I feel like I learned more deeply by using AI
- [ ] I want to get better at prompting
- [x] I had to do a lot of my own thinking
- [ ] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
> A full check of a long report took minutes, but I still had to decide which gaps cost the most marks and who should fix them.

### AI Thought Partner Tracker — Week 7 (Adam)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 22/12/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Check what was left in Part I five days before the deadline, and prepare the architecture diagram for the PDF. I used AI because I was worried I had missed something.

**2. What prompt(s) did you use?**
> "check what havent done"<br>
> "just breakdown for part 1 only"<br>
> "isnt it already got"

**3. What did the AI tool say?**
> It listed the remaining work for each member: diagrams still in Mermaid, missing tracker entries, and an old version number on the cover. It redrew the architecture diagram as an image.

**4. What did you think of the output?**
> It listed the architecture diagram as work to do, but the report already had one. When I questioned it, it explained that only the format needed changing, because Mermaid may not show in a PDF. The first list also mixed in Part II and my teammates' tasks, so I had to ask again to narrow it down to Part I and then to my own part.

**5. What did you do with the output?**
> I had the new diagram put into `main`, so my teammates can pull it and continue their work. I then asked for a list of only my own unfinished tasks.

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [x] I feel like I learned more deeply by using AI
- [ ] I want to get better at prompting
- [ ] I had to do a lot of my own thinking
- [ ] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
> Next time I will check our progress earlier.

### AI Thought Partner Tracker — Week 2 (Hafiy)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 20/11/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Understand the work given to me before starting anything: the project description, the Part I report template and my role in the group (Collection Worker actor, M4 Collection Scheduling and Assignment, UC-09 to UC-12, OPT-04, and the Gantt chart, wireframes and navigation flow). I used AI because the brief is long and uses many software engineering terms, and I wanted to be sure I understood what was expected of me before I began.

**2. What prompt(s) did you use?**
> Asked the AI to explain the assignment and the parts given to me in simple words: what my module and use cases cover, what each of my diagrams needs to show, and what I have to deliver for Part I. (Paraphrased.)

**3. What did the AI tool say?**
> It summarised the project brief, explained what the M4 module and my use cases (scheduling collections, assigning tasks, and the worker viewing and completing tasks) involve, and explained what a Gantt chart, wireframes and a navigation flow are and how they are marked in the report.

**4. What did you think of the output?**
> It was helpful because it explained the assignment in simple words, so I understood what my module, use cases and diagrams were about before I started. I still had to read the project description and the template myself to check that the explanation matched what the lecturer asked for.

**5. What did you do with the output?**
> I used the explanation to plan my part of Part I and to know which report sections, use cases and diagrams I am responsible for before starting work in Week 3.

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [x] I feel like I learned more deeply by using AI
- [x] I want to get better at prompting
- [ ] I had to do a lot of my own thinking
- [ ] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
> Using AI at the start saved me time because I did not have to guess what each part of the assignment meant. Next time I want to ask more specific questions, for example about how each part is marked, so the answers are more useful.

### AI Thought Partner Tracker — Week 3 (Hafiy)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 25/11/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Connect my laptop to the group's GitHub repository and learn the team workflow: pulling the latest changes, pushing my own work, and opening merge (pull) requests from my feature branch. I used AI because I had not used Git and GitHub together in a team before, and wanted to avoid breaking the shared repository.

**2. What prompt(s) did you use?**
> Asked the AI to connect my local folder to our GitHub repository, then to pull the latest changes, push my updates, and create a merge request from my branch.

**3. What did the AI tool say?**
> It connected the local repository to GitHub and ran the pull and push commands for me, explaining each step. It created my feature branch and opened a merge request so another member could review my changes before they go into `main`.

**4. What did you think of the output?**
> It was really helpful. I don't need to type the commands one by one to pull and commit using the command prompt.

**5. What did you do with the output?**
> I now work only on my own branch (`hafiy/M4-Collection-Scheduling-and-Assignment`), pull the latest `main` before I start, and push my changes to that branch. My Part I work went into `main` through a pull request (PR #5) instead of being pushed to `main` directly.

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [x] I feel like I learned more deeply by using AI
- [x] I want to get better at prompting
- [x] I had to do a lot of my own thinking
- [ ] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
> Letting the AI run the Git commands was fast, but I learned that I still need to understand what each command does, especially which branch I am on, so I do not push to `main` by mistake. I now check my branch before I start working.

### AI Thought Partner Tracker — Week 5 (Hafiy)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 09/12/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Get the project code running on my laptop: the server would not install.

**2. What prompt(s) did you use?**
> "Can you install what is needed to run this software smoothly?"

**3. What did the AI tool say?**
> The server package `better-sqlite3` has no ready-made Windows build for our version, so it needs a C++ compiler. It offered two fixes (downgrade the package, or install Visual Studio Build Tools); I chose the Build Tools so the shared package version stays the same. It also explained two PowerShell errors (`&&` is not supported in Windows PowerShell 5.1, and the script execution policy blocks `npm`).<br>

**4. What did you think of the output?**
> It was really helpful. I was confused about why I could not run the project, because I had already installed all the software. The AI explained that on Windows 11 the database package needs extra build tools (a C++ compiler) to install, and gave me the choice of an older package version or installing the Build Tools. It was easy and nice that it helped me fix it without any headache.

**5. What did you do with the output?**
> I installed the Build Tools so the shared package version stays the same, and in PowerShell I used `;` instead of `&&` and `npm.cmd` (later the RemoteSigned execution policy). After that, both the server and the client started with `npm run dev`, and I could log in to the app on my laptop.

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [ ] I feel like I learned more deeply by using AI
- [x] I want to get better at prompting
- [x] I had to do a lot of my own thinking
- [ ] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
> The AI found the real cause of the install error quickly and gave me two options to choose from, which helped me make the decision myself instead of just following it. I learned that some Windows problems need extra tools, and how to work around PowerShell errors.

### AI Thought Partner Tracker — Week 6 (Hafiy)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 19/12/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Check my own Part I progress against my assigned sections, use cases and diagrams.

**2. What prompt(s) did you use?**
> "Check my parts of the assignment for report 1, is there anything missing?"

**3. What did the AI tool say?**
> A checklist of my parts. Done: section 1.6, the M4 requirements, UC-09 to UC-12, the navigation flow and Wireframes 1–8 in laptop and iPhone versions. Missing or out of date: no wireframes for Log In and Register, User Management, Campus Map, Points and Bins, and Notifications; the risk table still at Week 5; the Gantt "Wireframes" bar not marked done; MS3 due the next day (20/12/2026); and blank comments in my tracker entries.

**4. What did you think of the output?**
> It was useful because it showed me clearly what I had already finished and what was still missing, so I did not have to go through the whole report by myself. The list of missing wireframes was the most helpful part because MS3 was due the next day. I checked each point against the report before acting on it.

**5. What did you do with the output?**
> I added Wireframes 9 to 13 (laptop and iPhone versions) so every screen in the navigation flow has one, marked the Wireframes bar done on the Gantt chart, and updated the risk table to Week 6 with a new risk R9. I committed the work to my branch and it was merged into `main`.

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [x] I feel like I learned more deeply by using AI
- [ ] I want to get better at prompting
- [ ] I had to do a lot of my own thinking
- [ ] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
> The checklist helped me finish the missing wireframes before the MS3 deadline. It worked best when I compared its list with the report myself, because a checklist is only useful if it matches what is really in the document.

### AI Thought Partner Tracker — Week 7 (Hafiy)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 23/12/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Double-check my parts of the Part I report before we submit on 27/12/2026, so there are no missing or out-of-date items. I used AI because the report is long and has been changed by all four members, and I wanted a second check against the group's to-do list.

**2. What prompt(s) did you use?**
> Shared the group's "Not done yet" list and asked "Is this true?"

**3. What did the AI tool say?**
> It checked each item on the list against the latest report on `main` and confirmed it: my tracker entries were missing for some weeks, the comments in Weeks 3 and 5 were blank, Week 5 said "three tasks" but listed two, and the risk table was still at Week 6. It also pointed out that my branch was 21 commits behind `main`, and that the wireframe images were still SVG and needed exporting to PNG for the PDF (risk R9).

**4. What did you think of the output?**
> It was helpful because it checked every item on the list against the latest report instead of me reading the whole document again. It also found things the list did not mention, like my branch being behind `main` and the Week 5 answers not matching each other, which I would probably have missed.

**5. What did you do with the output?**
> I updated my branch from `main`, split my Week 5 tracker entry so each week covers one task, added my missing tracker entries and filled in the blank comments. I kept the changes on my branch without pushing so I could check them first.

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [x] I feel like I learned more deeply by using AI
- [x] I want to get better at prompting
- [x] I had to do a lot of my own thinking
- [ ] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
> Doing a final check with AI before submitting gave me more confidence that my parts are complete and consistent. I learned that it is better to update my branch from `main` before editing, and to review the changes myself before pushing, so that nothing goes wrong right before the deadline.

### AI Thought Partner Tracker — Week 6 (Tian Yang)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 20/12/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Draw the Entity-Relationship Diagram (ERD) for the TT6L Campus Recycling and Waste Collection Management System using draw.io. I didn't rely heavily on AI for the actual design—I just used it to generate a visual reference image so I had a clearer layout to follow while drawing it manually.

**2. What prompt(s) did you use?**
> Asked AI to generate a reference ERD image for the Campus Recycling and Waste Collection Management System showing the main entities, attributes, PK/FK keys, and relationships.

**3. What did the AI tool say?**
> It generated a reference ERD layout showing entities including `USER`, `RECYCLING_POINT`, `BIN`, `WASTE_REPORT`, `COLLECTION_TASK`, `COLLECTION_RECORD`, `COLLECTION_SCHEDULE`, `SCHEDULE_DAY`, `STATUS_LOG`, `NOTIFICATION`, and `REWARD_TRANSACTION` along with their suggested attributes and crow's-foot relationships.

**4. What did you think of the output?**
> The layout was useful as a visual starting point so I didn't have to guess how to arrange 11 tables cleanly on a canvas. However, I still had to verify and manually rebuild the entities, data types, enums, nullability notes, and relationship lines in draw.io myself.

**5. What did you do with the output?**
> I used the AI-generated image strictly as a visual guide and drew the full ERD from scratch in draw.io, mapping out all 11 tables, their PK/FK/UK constraints, enums (e.g., `waste_type`, `fill_status`, `role`, `status`), and crow's-foot relationships.

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [ ] I feel like I learned more deeply by using AI
- [ ] I want to get better at prompting
- [ ] I had to do a lot of my own thinking
- [ ] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
>

---

### AI Thought Partner Tracker — Week 2 (Aidan)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 18/11/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Understand my assigned role in the project (Student/Staff actor, M3 Waste Reporting, OPT-01 rewards) and start planning the requirements survey. Terms like "actor", "use case" and "module" were new to me, and I wanted to know what my part actually involved before starting.

**2. What prompt(s) did you use?**
> "Explain what an actor and a use case are, using our recycling system as the example."<br>
> "What should a short survey of students ask to find requirements for a campus waste reporting system?"

**3. What did the AI tool say?**
> It explained that an actor is a role outside the system (Student/Staff, Collection Worker, Sustainability Officer, Administrator) and a use case is one goal the actor achieves, such as Submit Waste Report. For the survey it suggested asking how often students see full or damaged bins, whether they would report problems from their phone, what would stop them reporting, and whether reward points would motivate them.

**4. What did you think of the output?**
> The explanations matched Lecture 03 and made my role much clearer. The survey ideas were useful as a starting point, but some questions were too long or leading (for example "Would rewards motivate you?" pushes students to say yes), so they need rewording.

**5. What did you do with the output?**
> I used the explanations to read my use cases (UC-07, UC-08, UC-13) in the report draft. I kept the survey topics as a draft list to turn into a short form with neutral wording.

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [x] I feel like I learned more deeply by using AI
- [x] I want to get better at prompting
- [ ] I had to do a lot of my own thinking
- [ ] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
> Asking for examples from our own system worked better than asking for general definitions.

### AI Thought Partner Tracker — Week 3 (Aidan)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 25/11/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Review the use case diagram, which is assigned to me. I was not sure about the difference between «include» and «extend», or which way the arrows should point.

**2. What prompt(s) did you use?**
> "What is the difference between include and extend in a use case diagram? Give an example of each."<br>
> "Check our use case diagram against the actor table in Section 2.2. Is anything missing?"

**3. What did the AI tool say?**
> It explained that «include» means the base use case always performs the other one (arrow from the base to the included use case), and «extend» means the other use case is optional and only happens under a condition (arrow from the extending use case to the base).

**4. What did you think of the output?**
> The include/extend explanation matched the Sample Use Case Diagram from Dr. Mohana (Compose Post includes Add Image; Select Seat extends Book Flight), so I trusted it. I still had to check the arrow directions myself against the sample, because this is an easy mistake to make.

**5. What did you do with the output?**
> I used it to check the relationships in our diagram, for example that UC-15 Generate Performance Report correctly extends UC-14 View Performance Dashboard.

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [x] I feel like I learned more deeply by using AI
- [ ] I want to get better at prompting
- [x] I had to do a lot of my own thinking
- [ ] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
> Comparing the AI's answer with the lecturer's sample diagram was the best way to be sure it was right.

### AI Thought Partner Tracker — Week 4 (Aidan)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 02/12/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Make my first change to the group report on GitHub: adding my name and student ID to the cover table. I had never edited a shared repository before and did not want to break anyone else's work.

**2. What prompt(s) did you use?**
> "How do I edit a Markdown file on GitHub and commit the change?"<br>
> "What does a commit message do, and what should I write?"

**3. What did the AI tool say?**
> It explained how to open the file on GitHub, edit it, and commit with a short message that says what changed. It explained that each commit is a saved snapshot with the author's name, so the group can see who changed what.

**4. What did you think of the output?**
> Clear and easy to follow. It did not mention that the group prefers working on branches and pull requests instead of committing straight to `main`, so I learned that later from Adam's README.

**5. What did you do with the output?**
> I added my name and ID to the cover table and committed it (2 Dec). Later I set up my own branch so my future changes go through a pull request.

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [ ] I feel like I learned more deeply by using AI
- [x] I want to get better at prompting
- [ ] I had to do a lot of my own thinking
- [x] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
> The AI answered exactly what I asked but not what I should have asked. I need to give it more context about how my team works.

### AI Thought Partner Tracker — Week 5 (Aidan)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 09/12/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Understand the functional requirements for my module (FR-13 to FR-18 and OPT-01) well enough to explain them, since I will have to implement and defend M3 in Part II.

**2. What prompt(s) did you use?**
> "Explain FR-13 to FR-18 one by one in simple words, and tell me what MoSCoW priority means."<br>
> "Are these requirements testable? How would I test FR-18?"

**3. What did the AI tool say?**
> It explained each requirement (submit a report, report statuses, list own reports, officer review, no deleting reports, duplicate warning) and that MoSCoW means Must, Should, Could, Won't. For FR-18 it suggested a test: submit two reports for the same bin and category within 24 hours and check that the second one shows a warning.

**4. What did you think of the output?**
> Useful. Thinking about how to test each requirement helped me see why requirements must be specific; for example "within 24 hours" in FR-18 makes it testable. I noticed the explanation of OPT-01 did not say how many points a report earns; the report lists this as an open issue to confirm with the tutor.

**5. What did you do with the output?**
> I used it to understand my module before checking the UC-07 and UC-13 descriptions, and noted the OPT-01 points question as something to confirm.

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [x] I feel like I learned more deeply by using AI
- [ ] I want to get better at prompting
- [x] I had to do a lot of my own thinking
- [ ] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
> Asking "how would I test this?" taught me more than asking "what does this mean?".

### AI Thought Partner Tracker — Week 6 (Aidan)

| Tutorial & Group Name | Date |
|---|---|
| TT6L / G03 | 16/12/2026 |

**1. What was the task, and why did you decide to use AI to help?**
> Find out exactly what my part of Part I still needed before the 27/12 deadline, set up Git properly on my laptop, add the missing UC-08 description to the report, and fix the references, which were listed in Section 8 but never cited in the text. I used AI because the rubric has two parts (technical and documentation) and I wanted to see which template sections each mark comes from, and because I had not set up a Git branch or pull request on my own before.

**2. What prompt(s) did you use?**
> "Break down the Project Part I rubric and report template so I know exactly what my part needs."<br>
> "Go through our GitHub repo and explain my role and my groupmates' roles."<br>
> "Guide me on how to clone the repo, create my own branch and never commit to main."<br>
> "Check my Tutorial 3 submission. I'm pretty sure the use case specifications for my parts are there."<br>
> "Add in-text citations, but make sure to check the sources and make sure they're actually legit."

**3. What did the AI tool say?**
> It mapped each template section to the rubric marks (for example Section 3 links to Requirements analysis 6, Requirements modelling 3 and SRS 6) and to the lecture that teaches it, and summarised my role from the cover table. It walked me through `git clone`, `git checkout -b aidan/m3-waste-reports`, `git push` and opening a pull request. It found that my Tutorial 3 already had a full UC-08 description, so it added my own version to the report as Section 3.2.8 instead of writing a new one. For the references, it checked each source, added in-text citations in Sections 1.4, 1.5, 3, 3.2 and 5, and replaced Sommerville as the source for MoSCoW with the DSDM handbook, because it could not confirm that Sommerville covers MoSCoW.

**4. What did you think of the output?**
> Very useful. The rubric table showed that requirements and design carry most of the marks. It also made mistakes I had to correct: it suggested redrawing the use case diagram, but our lecturer had already approved it, and it first drafted its own UC-08 when I had already written one in Tutorial 3. Checking with Adam and my own tutorial work stopped me from doing unnecessary work.

**5. What did you do with the output?**
> I set up my branch, added UC-08 and the citations, and opened PR #6 for Adam to review instead of merging it myself. I asked Adam about the student survey, which the AI listed as my task; we found it comes from our own work breakdown, not the project brief, and it is on hold while Adam decides.

**6. Reflect on the process.**
Tick all that apply and add comments below.

- [x] I feel like I learned more deeply by using AI
- [ ] I want to get better at prompting
- [x] I had to do a lot of my own thinking
- [x] I'm not sure how to tell when the AI tool is wrong
- [ ] I relied too much on the AI

**Comments:**
> The AI does not know what the lecturer or my group has already decided, so I have to tell it. Asking it to check sources made me trust the references more.
