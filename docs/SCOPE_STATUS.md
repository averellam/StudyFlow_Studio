# Original scope vs Moss edition — December 1, 2026

The original PROJECT_PLAN.md is retained as the baseline. “Implemented” describes this local build, not a public deployment or a completed Safari visual review.

| Requirement | Current implementation | Assessment |
|---|---|---|
| Authentication | Register/login/logout, bcrypt, random server sessions | Implemented; automated API + DOM tested |
| Full task management | Create/edit/delete/status, title/description/date/estimate/priority | Implemented; tested |
| School/work/personal | Category filter plus new status filters | Implemented |
| Daily dashboard and due attention | Useful next action, time/energy inputs, overdue count, visible reminders | Implemented; graphical review pending |
| Due date and priority ranking | Deadline-first helper; priority breaks ties | Implemented; logic tested |
| User-controlled statuses | First step starts task; all steps offer completion; user may override | Implemented; step/status workflow tested |
| Reminder intensity | Off/Low/Medium/High and account preferences | Implemented; API/DOM tested |
| Adaptive reminders | Deadline windows, cooldown, completion/mute/snooze suppression, repeated-postponement guidance | Basic rule adaptation; no learned escalation |
| Ignored/postponed behavior | Work postponement count, recorded dismissal and suppression; no full behavioral model | Partial |
| Reschedule unfinished work | Planned work date separate from actual deadline; future work deferred from today's plan | Implemented; tested |
| User override | Edit, reorder, rebuild, mute, snooze, choose focus task | Implemented |
| Responsive UI | Desktop/mobile CSS, keyboard feed alternative, reduced-motion support | Implemented; real-browser QA pending |
| React/Node/Express/PostgreSQL | React/Node/Express, SQLite for local persistence | PostgreSQL remains a disclosed deviation |
| User stories/criteria | Task, session, planning and reward acceptance flows in CHANGES_AND_TESTING.md | Supplied draft, match to final rubric |
| Architecture/ER diagrams | Updated architecture notes and diagrams | Supplied |
| Wireframes | Existing screenshots document the older UI; no new formal wireframe set | Partial |
| Tests and seed data | Logic/API/DOM suites, isolated temporary databases, optional synthetic seed | Supplied; see TEST_RESULTS.txt |
| User/demo guide | START_HERE, README, demo questions and checks | Supplied |
| Public live product | Runnable locally; no production hosting provided | Pending |
| Final presentation/video/independent reviews | Speaking guide only; no fabricated deck/video/review | Pending student preparation |

## Added beyond the initial core

- Optional Moss companion with click and drag feeding, small animations and simple saved growth.
- Once-per-source reward ledger, distinct per account.
- Time/energy/effort-based work blocks with visible reasons.
- Saved plans, active focus sessions and recent session history.
- Honest partial-work counts and remaining estimates based on saved elapsed focus time.

## Deliberate limits

The helper uses deterministic keyword templates, including description context, not generative AI. No model learns the user's habits. There is one starting block per task in a plan; breaks are not part of the work budget. Task duration is an editable estimate, not a guaranteed finish time. Growth currently adds a sprout at three feeds and a flower at six; later feeding continues the counter without a full shop. Food variants are cosmetic choices from one snack balance.

In-app reminders require an open, signed-in app. There are no system/email notifications, external calendar sync, LMS integrations, autonomous deadline changes, or competitive anti-farming guarantees. SQLite and a single Node process are the local milestone architecture.
