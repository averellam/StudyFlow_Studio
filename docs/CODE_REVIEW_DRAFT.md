# Code review checklist — Moss edition

AI-assisted implementation draft. Review the code and explanations before submitting; do not claim independent review, public deployment, or a commit history that does not exist.

| Check | Evidence / finding |
|---|---|
| Dependencies and runtime | package.json + lockfile; Node 22.13+ required for built-in SQLite, Node 24 recommended |
| Startup/build | npm ci, npm run build, npm start; start.command is a convenience wrapper |
| Private/generated files excluded from Git | .gitignore excludes data, node_modules, dist, and secrets; ZIP intentionally includes the owner's local data for continuity |
| Authentication | server/app.js validates registration, hashes passwords with bcrypt and uses HttpOnly/SameSite cookies with server-side token hashes |
| Account ownership | Task queries and progress endpoints filter by authenticated user; foreign IDs return 404 or invalid-plan errors |
| Task validation | Nonblank title, valid enum values, real dates, positive bounded duration, bounded step array and stable IDs |
| HTML safety | React escapes text; description links recognize only HTTP/HTTPS and use noopener/noreferrer |
| Local Safari startup | Helmet upgrade-insecure-requests disabled outside production; HTTP assets stay HTTP |
| Persistent task data | SQLite with WAL; additive workspace/reward tables retain previous task/account records |
| Planning logic | src/logic.js: explicit urgency/energy/effort/time rules, no input mutation, partial work reported |
| Time tracking | server/progress.js computes elapsed session time; client cannot directly set workedMinutes |
| Duplicate reward protection | Unique user/source reward ledger; replayed steps, task completion and sessions do not pay twice |
| User control | Planned work date separate from deadline; rebuilding explicit, plan reorder, mute/snooze, optional companion |
| Accessibility | Labeled controls, dialog focus trap/Escape, keyboard feed alternative, reduced-motion CSS; full accessibility audit pending |
| State persistence | Per-account plan/rewards/focus in SQLite; current page via hash; completed-step history retained unless user explicitly removes it |
| Errors and notices | Server errors stay actionable; routine success notices auto-dismiss; feeding failure does not show a false success |
| Tests | Logic, API/isolation, reward/focus and React DOM workflow; actual run results in TEST_RESULTS.txt |
| Known technical debt | main.jsx remains large; no TypeScript/linter, PostgreSQL, password recovery, or multi-process deployment support |
| Manual review pending | Real Safari/mobile rendering, physical drag, keyboard flow and a brief real-time timer test |

## Code worth explaining aloud

1. `makePlan`: filter completed/future-planned tasks, protect urgent deadlines, use energy to choose effort and cap blocks, report remaining work.
2. `rewardTask` / `award`: stable event identity and database uniqueness stop replay rewards.
3. `focusElapsed` / focus finish: server timestamps account for pauses and cap work at the selected session length.
4. `hydratePlan`: show current task data while retaining the saved plan and subtracting work since allocation.
5. `MossArt` / `Moss`: SVG layers, CSS states, drag/drop and a button that performs the same feeding action.

## Personal submission fields

- Student: Averella McClean (verify preferred name).
- Actual repository URL / commit: fill only after committing your reviewed version.
- Actual deployed URL: fill only after hosting and checking it.
- Independent reviewer and date: leave blank until someone actually reviews it.
- Presentation/recording: use the supplied speaking guide to prepare your own demonstration.
