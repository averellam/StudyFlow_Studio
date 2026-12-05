# StudyFlow Studio

Visual update of the uploaded project. Start with **START_HERE.md** for run instructions and a list of changes.

# StudyFlow + Moss

A manageable next step, with a companion to celebrate it.

StudyFlow helps a student choose work that fits their available time and self-reported energy while preserving actual deadlines. Completing a small step, finishing a task, or saving at least one minute of focus earns a snack. Feed Moss by dragging a treat or clicking Feed Moss. No penalties for overdue work or absence.

See **START_HERE.md** for startup, sign-in, and a short acceptance walkthrough.

## Commands

- `npm ci`: install locked dependencies (Node 22.13+; Node 24 recommended).
- `npm run build`: build the React application into dist.
- `npm start`: Express server at http://localhost:3000.
- `npm test`: logic, API/isolation, rewards/focus, and React DOM interaction tests using temporary databases.
- `npm run format:check`: Prettier verification.
- `npm run seed`: optional synthetic demonstration account; existing data preserved.

## How adaptation works

Completed tasks are excluded. Tasks planned for future work dates stay outside today's plan. Overdue/due-today work takes precedence; among urgent tasks, deadlines and priority decide order. Low energy prefers lower-effort work after urgent tasks. Otherwise, earliest deadlines come first and priority breaks ties. Blocks are capped at 10/25/50 minutes for Low/Medium/High energy and at the user's available minutes and task's remaining estimate.

Each task gets at most one starting block per plan; spare time may remain. Explanations and remaining work are visible. Users may move a block earlier or rebuild. Saving focus work reduces remaining estimates and the block still to do. Completing steps does not invent time spent. Existing plans are retained after edits and can be rebuilt explicitly; there is no invisible autonomous deadline change.

## Structure

- `src/main.jsx`: account/workspace UI, task editor, planning, reminders, rule-based helper.
- `src/logic.js`: testable ranking, energy/time planning, reminder rules, step templates.
- `src/Moss.jsx`: layered SVG, reactions, accessible feeding and drag/drop.
- `src/Focus.jsx`: task-linked persisted timer controls and session history.
- `server/app.js`: authentication, validation, task ownership, reminders.
- `server/progress.js`: additive upgrade, account-owned workspace, reward ledger, feeding, focus endpoints.
- `server/db.js`: SQLite setup; existing records are retained.
- `tests/`: automated regression coverage.

## Data and security

SQLite is stored at `data/studyflow.sqlite`, with WAL files while the server runs. Use a consistent database backup, or stop the server before copying the full data folder. Passwords are bcrypt hashes; sessions use random HttpOnly cookies with server-side token hashes. API queries restrict tasks and workspace data by the authenticated user. Reward sources are unique per user; replaying a completed step/session does not award twice. Client-supplied snack balances and focused minutes are ignored.

Production requires HTTPS, `NODE_ENV=production`, a persistent disk, and appropriate hosting. SQLite replaces the originally proposed PostgreSQL and is a disclosed scope deviation. The Express server is intended for one local Node process in this class milestone.

A public deployment, real-browser QA, and any teacher-specific presentation/SEO deliverables remain separate checks. See `docs/SCOPE_STATUS.md`.
