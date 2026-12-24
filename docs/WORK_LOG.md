# EcoBin MMU: Work Log

A running record of what changed in the project, by date. Newest day first.
Each entry links to the commit so you can open it on GitHub and see the exact lines that changed.

---

## Tuesday 22/12/2026 (Week 7), Adam

### What I did

| Time | Commit | Change |
|---|---|---|
| 16:53 | [`b50cc90`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/b50cc90) | **Architecture diagram (Section 5).** Mermaid version replaced with an image, so it shows correctly in the PDF. Same tiers, modules and connections. Source and generator script in `docs/diagrams/`. Version 0.16. In `main`. |
| 16:56 | [`dc3ac95`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/dc3ac95) | **AI tracker (Section 9).** Draft entries for my Weeks 4 and 7. In [PR #8](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/pull/8). |
| 17:03 | [`f68fe9f`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/f68fe9f) | **AI tracker.** Filled in more of the Week 4 and 7 answers. In PR #8. |
| 17:15 | [`8175ec3`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/8175ec3) | **Merged PR #8.** Week 4 and 7 trackers finished, Week 6 boxes ticked, cover page version updated. Version 0.17. |
| 17:22 | [`1df44ef`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/1df44ef) | **ERD (Section 4.1), merged PR #9.** Mermaid version replaced with a readable crow's-foot image. Same 11 entities and 20 relationships. Version 0.18. |
| — | (references) | **References (Section 8).** Mermaid is now cited in 1.6 and the draw.io note is removed. Version 0.19. |
| — | (check) | Checked what is left in Part I for each member (list below). |

### Things I found (not fixed yet)

- Risk table (1.6) still says Week 6.
- The Gantt chart and navigation flow can stay as Mermaid: they show correctly in a test PDF export.
- The code uses `/api/scheduling` and `/api/reporting`, but the report has `/api/schedules`, `/api/tasks`, `/api/dashboard` and `/api/notifications`. To fix in Part II.

### Left for Part I (due 27/12/2026, 11:59 PM)

- Tian Yang: trackers for Weeks 2, 3, 4, 5 and 7; Week 6 boxes, comment and the ERD part.
- Hafiy: trackers for Weeks 2, 4, 6 and 7; blank comments in Weeks 3 and 5; Week 5 says three tasks but lists two; risk table to Week 7.
- Aidan: Week 7 tracker only.
- Adam: ask the tutor the two open issues in Section 7; version 1.0 and the final PDF.

---

## Wednesday 16/12/2026 (Week 6), Adam

### What I did

| Time | Commit | Change |
|---|---|---|
| 08:52 | [`be950f3`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/be950f3) | **AI tracker (Section 9).** Filled in the blanks in my Week 2 entry and added my Week 3 and Week 6 entries. Labelled every entry with the member's name, and grouped mine together. |
| 09:12 | [`ba69349`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/ba69349) | **Cover page and names.** Group set to G03; Member 2 filled in as Wong Tian Yang (252UC2425U); old "placeholders" draft note removed; "Member 2" and "Member 3" replaced with Tian Yang and Aidan in the scope, work breakdown, architecture and screen tables. Version 0.7. |
| 09:13 | (pull requests) | **Closed PR #2 and PR #4** without merging, with a comment on each. Both were based on old copies of the report and would have undone newer work. Tian Yang's name and ID were copied into `main` by hand instead. |
| 09:28 | [`d55b0ee`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/d55b0ee) | **Gantt chart (Section 1.6).** Updated to Week 6: done, in-progress and late tasks marked; task dependencies added; new bars for the remaining use case descriptions and for redrawing diagrams as images; MS3 and MS5 milestones added. Progress note rewritten. Version 0.8. |
| 09:35 | [`2284fe2`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/2284fe2) | **Work log.** Created this file to record each day's changes. |
| 09:40 | [`f924f71`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/f924f71) | **Merged PR #3** (backend security fixes): JWT secret required, role and status checked from the database on every request, task and report actions guarded and run in transactions. Changes `middleware/auth.ts`, which M1 builds on. |
| 09:40 | [`3080cfa`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/3080cfa) | **Merged PR #1** (README team onboarding section). |
| 09:41 | (branches) | **Deleted old branches** `adam/m5-notifications` (already in `main`) and `adam/report-real-names` (replaced by the cover page fix). No open pull requests left. |

### Things I found (not fixed yet)

- 9 use cases have no description: UC-02, 03, 04, 05, 06, 08, 14, 15, 16. They were in a "brief" table that was lost when PR #5 was merged.
- Use case diagram: Administrator not linked to UC-03 and UC-16; UC-07's include to Send Notification missing; no use case for the Campus Map (OPT-02).
- References in Section 8 are never cited in the text.
- Traceability table (Section 7) is missing NFR-05, 06, 07, 08 and 11.
- Student survey missed its 13/12 target. New target: 20/12.
- No wireframes yet for the Campus Map, Leaderboard, User Management and Login screens.

### Decisions

- Late items (survey, remaining use case descriptions) moved to 20/12 (MS3).
- Version stays a draft (0.8) until the final submission, which will be 1.0.
- Part II work starts on new branches from the latest `main`, one per piece of work: `adam/m1-user-management`, `adam/m5-notifications-v2`, `adam/opt-02-campus-map`.

### Still to tell the group

- Hafiy: I updated the Gantt chart in his Section 1.6.
- Tian Yang: his PR #4 was closed and his details are now on `main`.
- Aidan and Tian Yang: they still have no AI tracker entries.

---

## Thursday 24/12/2026 (Week 7), Adam

### What I did

On branch `adam/tutor-clarifications`, built on Hafiy's branch (not merged into `main` yet).

- **Tutor's clarifications applied** (report version 0.21): the Administrator manages accounts and monitors system usage, and no longer has officer tasks. Added FR-32, UC-17 Monitor System Usage, Wireframe 14 and `USER.last_login_at`.
- **Reward points defined:** 10 points per resolved report, once per report, none for rejected or duplicate reports (same as the code).
- Updated the use case diagram, ERD, navigation flow, traceability table and officer wireframe menus. Closed the two tutor questions in Section 7.

- **Pre-submission fixes (version 0.22):** use case headings use the UC IDs, Gantt chart and risk R9 updated, wireframes exported to PNG (rerun `rsvg-convert -z 2` after changing `generate.py`), note added to my Week 2 tracker.

- **ERD (version 0.23):** added `LOGIN_LOG` in place of `USER.last_login_at`, added `POINT_FOLLOW`, and made the reward's report required.

- **Rubric check (version 0.25):** fixed two leftover Officer/Admin references, added risk owners, NFR priorities and ERD relationship reasons, and split the navigation flow by role. The owners and priorities are proposals for the group to confirm.

### Still to do in Part II

- Code: add `LOGIN_LOG` and `POINT_FOLLOW` to `schema.sql`, make `REWARD_TRANSACTION.report_id` NOT NULL, record each login, build the System Usage page, and remove `ADMIN` from the officer routes.
- Figma does not have Wireframe 14 or the menu changes yet.

### Still to tell the group

- Tian Yang: Administrator is off UC-14 and UC-15, and your ERD gained `LOGIN_LOG` and `POINT_FOLLOW`.
- Aidan: the points rules are now written under the functional requirements.

---

## Wednesday 23/12/2026 (Week 7), Hafiy

### What I did

All changes are on branch `hafiy/M4-Collection-Scheduling-and-Assignment` (pushed, not merged into `main` yet). Committed just after midnight, so the commit time shows 24/12.

| Time | Commit | Change |
|---|---|---|
| — | (setup) | **Brought my branch up to date with `main`** (21 commits: use case descriptions, new use case diagram, ERD and architecture images, references check, Aidan's trackers). |
| 00:26 | [`e7ccec2`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/e7ccec2) | **Risk table updated to Week 7.** Column renamed "Status (Week 7)". R2 changed to Reduced (MS3 met on 20/12/2026); R1, R3, R4 and R5 updated; R9 now says the diagrams are PNG but the 26 wireframes are still SVG and need exporting before the PDF. |
| 00:26 | [`e7ccec2`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/e7ccec2) | **AI tracker (Section 9).** New Week 2 entry (understanding the assignment), Week 6 entry (Part I progress check) and Week 7 entry (final check before submission). Week 5 now covers one task only (getting the project running), and its question 4 wording was fixed to match question 5. Comments and ticks filled in for Weeks 2, 3, 5, 6 and 7. |
| 00:26 | [`e7ccec2`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/e7ccec2) | **Revision history row 0.20** added and cover page version changed to 0.20 (23/12/2026). |


### Still to tell the group

- Everyone: my Week 7 changes are on my branch; I need to open a pull request so they reach `main` before Friday's proofread.

---

## Saturday 19/12/2026 (Week 6), Hafiy

### What I did

All changes are on branch `hafiy/M4-Collection-Scheduling-and-Assignment` (not merged into `main` yet).

| Time | Commit | Change |
|---|---|---|
| — | (setup) | **Ran the app locally.** Brought my branch up to date with `main` (9 commits, including the Week 6 Gantt chart and the backend security fixes). Created a local `server/.env` with a `JWT_SECRET` (gitignored, never committed). Seeded the database and logged in as the worker to check it works. |
| 19:08 | [`cd86200`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/cd86200) | **Wireframe 7: My Reports and Report Detail (UC-08, OPT-01)** and **Wireframe 8: Leaderboard (OPT-01)** added to Section 6. These screens had no wireframe before. |
| 19:08 | [`cd86200`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/cd86200) | **Laptop and iPhone versions of every wireframe.** Wireframes 1–8 are each drawn twice: a laptop browser with the right top menu for the user's role, and an iPhone (390 × 844). Section 6 shows a *Laptop:* and an *iPhone:* picture under each heading (16 pictures). Headings no longer say "mobile" or "desktop"; the intro paragraph and source-file note were updated to match. |
| 19:08 | [`cd86200`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/cd86200) | **Wireframe files.** 16 new SVGs in `docs/wireframes/`, named `wfN-<screen>-laptop.svg` and `wfN-<screen>-iphone.svg`; the 6 old single-version SVGs deleted. Owner names on the pictures changed from "Member 2/3" to Tian Yang (WF4) and Aidan (WF1, 2, 7, 8). `generate.py` now draws both frames and writes all 16 files (`python docs/wireframes/generate.py docs/wireframes`). |
| 19:08 | [`cd86200`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/cd86200) | **Fixed `npm run dev` on Windows.** The `NODE_ENV=${NODE_ENV:-development}` prefix from the security fix only worked in Unix shells. The script now preloads `server/scripts/dev-env.js`, which sets `NODE_ENV=development` when it is not set, on Windows, macOS and Linux. Tested: the server starts even without a `.env` file. |
| 19:08 | [`cd86200`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/cd86200) | **AI tracker.** Filled in question 5 of my Week 3 and Week 5 entries. Revision history row 0.9 added. |
| — | (Figma) | **Figma file** "EcoBin MMU – Wireframes (Part I)": page "Wireframes" has Wireframes 1–8 as editable frames; page "Laptop & iPhone" has all 16 laptop and iPhone frames. Emoji icons left out because Figma's Inter font has none. Private to me for now. |
| 20:07 | [`6faa8a5`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/6faa8a5) | **Wireframes 9–13 added** to Section 6, each in a laptop and an iPhone version: WF9 Log In, Register and Forgot Password (UC-01, UC-02), WF10 User Management (UC-04), WF11 Campus Map (OPT-02), WF12 Recycling Points and Bins (UC-05, UC-06), WF13 Notifications (UC-16). Every screen in the navigation flow now has a wireframe (13 wireframes, 26 pictures). 10 new SVGs in `docs/wireframes/`; `generate.py` now writes all 26. |
| 20:07 | [`6faa8a5`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/6faa8a5) | **Gantt chart:** the "Wireframes" bar is now `done` (finished 19/12); the progress note says all 13 wireframes are finished. |
| 20:07 | [`6faa8a5`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/6faa8a5) | **Risk table updated to Week 6:** column renamed "Status (Week 6)"; R2, R4, R5, R6, R7 (survey now Late, new target 20/12) and R8 (Windows dev script fixed) updated; new **R9** (SVG images may not show properly in the exported PDF: export to PNG and check the PDF in Week 7). Revision history row 0.10 added. |
| — | (Figma) | **Figma:** the 10 new frames (WF9–13, laptop and iPhone) added to the "Laptop & iPhone" page, which now has all 26 frames. |

### Things I found (not fixed yet)

- The Figma file is private; it needs sharing with the group before the final review.

### Still to tell the group

- Adam: I changed the `dev` script in `server/package.json` (from his security fix) so it works on Windows.
- Aidan: Wireframes 7 and 8 (his UC-08 / OPT-01 screens) are drawn; check the "This month / All time" switch on the Leaderboard is what he wants.
- Adam: Wireframes 9, 10, 11 and 13 (his log in, user management, campus map and notification screens) are drawn; check the pin colours on the Campus Map and the emailed set-password link for new staff.
- Tian Yang: Wireframe 12 (Recycling Points and Bins, UC-05 / UC-06) is drawn; please check it.
- Everyone: wireframe file names changed to `-laptop.svg` / `-iphone.svg`.

---

## Wednesday 09/12/2026 (Week 5), Hafiy

### What I did

| Time | Commit | Change |
|---|---|---|
| 22:44 | [`5650495`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/5650495) | **My Part I sections.** UC-09 and UC-11 full descriptions in the same 3-column format as the others; Gantt chart and risk register updated for Week 5 (new R7, R8); MySQL changed to SQLite to match the code; wireframes redrawn as annotated SVGs plus new Wireframe 5 (Schedules) and 6 (Task Assignment); Week 3 and Week 5 AI tracker entries; "Member 4" replaced with Hafiy. Version 0.6. |
| 22:53 | [`798f190`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/798f190) | **Merged PR #5** (my branch into `main`). |
| 22:54 | [`70230c0`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/70230c0) | **AI tracker.** Tidied my Week 3 and Week 5 entries. |

---

## How to add a new day

Copy the "Wednesday 16/12/2026" block, change the date, and fill in the table. To list a day's commits:

```
git pull
git log --since="2026-12-16 00:00" --until="2026-12-16 23:59" --oneline
```

- 24/12/2026 (Adam): report v0.26 adds UC-18 View Recycling Points and Map. Use case diagram layout moved to fit it; tell Aidan (diagram owner). UC-18 assigned to Adam as a proposal.
