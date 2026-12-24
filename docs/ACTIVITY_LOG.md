# EcoBin MMU: Adam's Activity Log

What I have done on this project, by date, newest first. Commit links open on GitHub.
The team-wide record is in [WORK_LOG.md](WORK_LOG.md). This file lists only my own work.

Repo: https://github.com/KeemHEHE/-CSE6214-Software-Engineering-
Work from 22/12 onward is on the branch `adam/m5-notifications`. It has not been merged into `main` yet.

---

## Thursday 24/12/2026 (Week 7)

| Commit | What I did |
|---|---|
| [`94a82f3`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/94a82f3) | **Print QR for bins (FR-11).** "Print QR" on each bin and "Print all QR codes" per point. Each label shows the QR code, bin code, waste type and point name, and only the labels print. The code opens `/report?qr=...`. A logged-out user who scans it logs in and returns to the report form with the point and bin filled in. Added the `qrcode` package to the client. |
| [`9cb98c9`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/9cb98c9) | **User management (Wireframe 10, UC-04) and Login/Register (Wireframe 9, UC-01, UC-02).** Admin list with search, role and status filters, paging, role change and deactivate/activate. Staff accounts are created by an emailed set-password link. An admin cannot change their own role or deactivate themselves. Login says how many tries are left before the 15-minute lock. Register has confirm password, inline errors, an 8-character minimum and MMU-email-only checks. The verify link prefills the Verify page. |
| [`88662cc`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/88662cc) | **Student screens (Wireframes 1, 7, 8, 11).** Report a Problem (category choices, 500-character counter, JPG/PNG photo up to 5 MB, duplicate warning with "Submit anyway", QR prefill). My Reports with status filter, detail panel and reward points. Leaderboard with This month and All time. Recycling Points list. Campus Map with colour-coded pins. Student menu. Server checks the report fields and photo, and students can only open their own reports. |

## Wednesday 23/12/2026 (Week 7)

| Commit | What I did |
|---|---|
| [`524d2b5`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/524d2b5) | **Made the officer and worker screens follow the wireframes.** New Tasks page (Wireframe 6), Points & Bins page (Wireframe 12), Schedules form with its error rules (Wireframe 5), Dashboard changes (Wireframe 4), Today's Tasks and Upcoming for workers (Wireframe 3), and a role-based top menu. Server: schedule validation, officer notifications, a damaged bin creates a High priority report, reassigning a task notifies both workers, deactivating a point asks for confirmation. |
| [`5bb6b0c`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/5bb6b0c) | **Profile, Forgot password and Reset password screens (UC-03, FR-05, FR-06).** Profile edits need the current password to change the password. The reset token works once. |
| [`5bddb0c`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/5bddb0c) | **Notifications screen and bell with unread count (Wireframe 13, M5).** Mark read and mark all read. Escalation notices are not repeated. |

## Tuesday 22/12/2026 (Week 7)

| Commit | What I did |
|---|---|
| [`cc23217`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/cc23217) | **Merged `main` into my branch** and settled the conflicts in the reports and scheduling code, keeping Aidan's and Hafiy's versions. |
| [`0d1d350`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/0d1d350) | **Restyled the client** and tidied the officer point rows. |
| [`0caedfa`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/0caedfa) | **Performance dashboard (UC-15).** Date range, weight by type, top points, weekly trend and CSV export. |
| [`6d6a577`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/6d6a577) | **Worker screen.** Today's tasks, mark Missed with a reason, completion remarks and point names. |
| [`9405252`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/9405252) | **Officer Reports Queue and review screen.** Priority, create a collection task, resolve, reject, mark duplicate. |
| [`f5cff3a`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/f5cff3a) | **Schedules screen** for officers and admins. |
| [`79f6930`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/79f6930), [`7a7f60a`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/7a7f60a), [`b50cc90`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/b50cc90) | **Part I report.** References check (Mermaid cited), ERD as a crow's-foot image, architecture diagram as an image, my Week 4, 6 and 7 AI tracker entries, work log for the day. |

## Monday 21/12/2026 (Week 7)

| Commit | What I did |
|---|---|
| [`57cd43f`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/57cd43f) | Use case diagram replaced with a UML image. |
| [`de83070`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/de83070) | Traceability table completed with NFR-05, 06, 07, 08 and 11. |
| [`99f1ce6`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/99f1ce6) | Dropped the student survey, which the project brief does not require. |
| [`dd06b56`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/dd06b56) | Use case descriptions for UC-02, 03, 04, 05, 06, 14, 15 and 16. |
| [`919b1b8`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/919b1b8), [`0c01132`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/0c01132) | Merged Aidan's waste reports branch and Hafiy's scheduling branch into `main`. |

## Wednesday 16/12/2026 (Week 6)

| Commit | What I did |
|---|---|
| [`2284fe2`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/2284fe2), [`c1aac6e`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/c1aac6e) | Work log, with merges and branch cleanup. |
| [`f924f71`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/f924f71), [`3080cfa`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/3080cfa) | Merged the backend security fixes and the README onboarding branches. |
| [`d55b0ee`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/d55b0ee), [`ba69349`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/ba69349), [`be950f3`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/be950f3) | Gantt chart updated to Week 6, cover page completed, AI Thought Partner Tracker revised. |

## Early December and late November

| Date | Commit | What I did |
|---|---|---|
| 02/12 | [`d955e57`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/d955e57) | Fixed the high-severity backend review findings. |
| 29/11 | [`9fc2ba6`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/9fc2ba6) | Added the project's helper agents (reviewer, security, backend, frontend, tester, report writer, diagrams). |
| 25/11 | [`5100aa8`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/5100aa8) | Team onboarding section in the README. |
| 24/11 | [`85e42a5`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/85e42a5) | Progress tracker split by writing, diagrams and code. |
| 23/11 | [`1793c3b`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/1793c3b) | Part II project skeleton (Node/Express and React). |

## November (Weeks 1 to 3)

| Date | Commit | What I did |
|---|---|---|
| 20/11 | [`628a9c1`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/628a9c1) | WBS task 1.1 now says WhatsApp. |
| 18/11 | [`a9892d0`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/a9892d0), [`1fd402c`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/1fd402c), [`2d5e2a1`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/2d5e2a1) | Divided the work among four members, assigned one Level 5 feature to each member, and made the report match the official template. |
| 18/11 | [`58a2928`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/58a2928), [`a03f148`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/a03f148), [`6909e82`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/6909e82) | Part I report draft, ERD fixes (cardinalities, schedule days, missing columns), my name and student ID. |
| 17/11 | [`a6d7fcf`](https://github.com/KeemHEHE/-CSE6214-Software-Engineering-/commit/a6d7fcf) | Added the project description and the report template as Markdown. |

---

## Totals so far

- Screens built or reworked: officer, worker, student, admin, login and register, notifications, profile and map.
- Every screen above follows the Part I wireframes, except the items in the next section.
- The server rules for each screen were tested by calling the API directly. Most screens were also checked in the browser.

## Not done yet

- "Pick on map" on the Points form (Wireframe 12).
- "Follow this point" on the Campus Map (Wireframe 11).
- Check of the phone-sized wireframes.
- Pull request from `adam/m5-notifications` into `main`.
- Real email sending (verification and reset emails are printed to the server console).
- PDF export of the monthly report uses the browser's print dialog.
