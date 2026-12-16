# EcoBin MMU: Work Log

A running record of what changed in the project, by date. Newest day first.
Each entry links to the commit so you can open it on GitHub and see the exact lines that changed.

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

## How to add a new day

Copy the "Wednesday 16/12/2026" block, change the date, and fill in the table. To list a day's commits:

```
git pull
git log --since="2026-12-16 00:00" --until="2026-12-16 23:59" --oneline
```
