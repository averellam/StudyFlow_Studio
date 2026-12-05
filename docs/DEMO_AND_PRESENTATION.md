# Final demonstration preparation

## Your project in two sentences

“StudyFlow helps students restart when a task list feels overwhelming. It fits a manageable first work block to the time and energy they report, preserves real deadlines, and celebrates progress through a companion called Moss.”

## A reliable 4–5 minute demonstration

1. **Purpose, 20 seconds.** Explain the problem: a list tells you what exists but not necessarily what is manageable right now. Do not claim uniqueness across all productivity apps or medical effectiveness.
2. **Working data, 30 seconds.** Sign in, show your private task list, create or edit a task with deadline, estimate, effort and small steps. Explain that the description influences keyword templates, not a language model.
3. **Visible adaptation, 60 seconds.** Choose Low energy and 15 minutes. Read one reason and the remaining-work count. Change to High energy and 45 minutes; rebuild and show the difference. The user remains in control.
4. **Plan → work, 45 seconds.** Start a specific task. The task's title and next unchecked step appear in Focus. Pause and return to Planner: the saved plan remains. Reload to show page/session persistence.
5. **Small progress → Moss, 40 seconds.** Check a small step. Status becomes In Progress and one snack is earned. Drag or click-feed the snack; Moss reacts. Explain that overdue work never harms the creature.
6. **Deadline safety, 30 seconds.** Show the actual due date, choose Work on tomorrow, and demonstrate that only the planned work date changed.
7. **Evidence and limits, 30 seconds.** Mention passing automated functional checks, SQLite persistence, and owner-restricted endpoints. State current limits honestly.

Before presenting, use a disposable demonstration account and synthetic tasks. Don't show personal descriptions or passwords. Have a short screen recording as backup if you make one; this package does not include a recording.

## Questions a professor may ask

**What makes it adaptive?**

Explicit, inspectable rules respond to available minutes, self-reported energy, task effort, deadlines, planned work dates, remaining estimates and completion. Saved focus minutes reduce future estimates. Rebuilding adjusts the proposed workload; explanations tell the user why. It is not machine learning.

**Why a creature?**

The practical planning functionality helps choose an action. The companion makes small progress visible and gives the user an optional interactive reward. The design avoids guilt: no health loss, punishment, or streak reset.

**Why not Tiimo or another planner?**

This is a class implementation focused on manageable restarts, explicit deadline-safe replanning, and a companion/reward interaction. It is not presented as a replacement that outperforms an established commercial application.

**How do you avoid duplicate rewards?**

A server-side rewards table has a unique key on user and reward source. Stable step IDs identify progress, task IDs identify completion, and session IDs identify focus saves. Replaying a saved source does not issue another snack. This is not a comprehensive anti-cheating system for a competitive game; deliberately inventing new tasks/steps is allowed.

**How do you know focused time is real?**

The server tracks start, elapsed, pause and resume timestamps. The finish endpoint calculates whole elapsed minutes and caps them at the selected session length. The browser cannot set workedMinutes through task editing. It records elapsed session time, not proof the user was attentive.

**Why doesn't checking steps subtract time?**

The application does not know how much time a step took. Only saved focus minutes reduce the estimate. The user can edit the total estimate if it was inaccurate or complete the task when done.

**Can users change the recommendation?**

Yes: adjust time/energy, move blocks earlier, edit effort/estimate, choose a task directly, plan work for another date, or change the actual deadline explicitly. Nothing silently extends a deadline.

**What is saved?**

Per-account tasks, preferences, work plan, focus session/history, snack balance, feed count and reward ledger in SQLite. The URL hash preserves which page is open. The plan retains references to owned tasks rather than copies of another account's data.

**Why SQLite rather than PostgreSQL?**

SQLite provides local persistence with no extra service setup. PostgreSQL was in the original proposal, so this is a disclosed stack deviation, not a fulfilled PostgreSQL requirement. If that choice is binding, address it with the professor.

**What remains incomplete?**

Real-browser/Safari/mobile visual verification, public production deployment, calendar synchronization, generative AI, broader task understanding, more habitat items, password recovery, and advanced behavior-learning are not claimed as completed. Formal independent reviews, public metrics, slides and a recording are not fabricated.

## Explain these files first

- `src/logic.js`: how the planner chooses work and explains it.
- `server/progress.js`: saved workspace, rewards, feeding, elapsed focus tracking.
- `src/Moss.jsx`: SVG layers and interaction states.
- `tests/progress.test.js`: reward replay, account isolation, deadline retention and persisted sessions.

Use `docs/SCOPE_STATUS.md` alongside the original PROJECT_PLAN.md for the required scope comparison. Add your own repository/live URL only after they actually exist.
