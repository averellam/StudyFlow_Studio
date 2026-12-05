# StudyFlow Studio — start here

## Open this version on your Mac

1. Stop the previous server with **Control+C** in its Terminal. Leave your old project folder intact as a backup.
2. Extract this ZIP into a **new folder**. Open the enclosed **StudyFlow_Studio** folder in VS Code.
3. Right-click that folder → **Open in Integrated Terminal**. Run these commands without the Markdown backticks:

```bash
npm ci
npm run build
npm start
```

4. Keep Terminal running. Open **http://localhost:3000** (HTTP, not HTTPS).
5. Sign in with your existing account. The database from the ZIP you sent is included, with accounts/tasks preserved. Existing browser sessions were cleared in the delivered copy, so sign in again.

Node.js **22.13+** is required; **24 LTS** is recommended. The SQLite features are built into Node, so no database service or external API key is needed. The Safari security-header fix is retained.

Double-clicking `start.command` is an alternative if macOS permits it. It installs, builds, optionally creates the synthetic demo account, and opens the browser. If your Mac blocks the script, use the commands above.

## Visual changes in this version

- A task-first Home with the next unchecked step, a compact planner, your task list, and real progress.
- Forest-green navigation, sage ivory background, cream surfaces, serif headings, and restrained terracotta accents.
- A smaller Moss panel with the existing feeding and reward interactions.
- Compact task rows with completion circles, step progress, status filters, and an actions menu.
- A circular focus timer with the existing task-linked timing and session history.
- An optional four-screen Quick tour, available from the top bar.
- Responsive layouts for desktop and narrow screens; reduced-motion preferences are respected.

## First five things to try

1. **Tasks → ••• → Edit** a task. Add a custom step, or choose **Suggest steps**, edit the suggestions, and save.
2. Check one step. The task becomes **In Progress**, and you earn a snack once for that step.
3. **Home → Moss:** drag a snack onto Moss, or select a treat and click **Feed Moss**. Three feeds add a growth stage. There is no health penalty for taking time away.
4. Build a plan with **15 minutes + Low energy**, then try **45 minutes + High energy**. Read “Why this fits,” the partial-work remainder, and the work outside the plan.
5. **Start task** from a plan. Pause, reload, or return to Planner: the session and plan survive. **Save work** records whole minutes actually focused; a session of at least one minute earns one snack.

**Tasks → ••• → Work on tomorrow** changes the planned work date, never the deadline. Change the actual due date only in Edit. Deadlines stay visible even when work is planned for a later day.

## Presentation preparation

- `docs/DEMO_AND_PRESENTATION.md`: short demonstration sequence, explanations, and likely questions.
- `docs/CHANGES_AND_TESTING.md`: your testing notes mapped to changes and manual checks.
- `docs/SCOPE_STATUS.md`: original requirements compared with this build; remaining gaps are explicit.
- `docs/CODE_REVIEW_DRAFT.md`: concise code-review checklist with real file references.
- `docs/TEST_RESULTS.txt`: automated test/build results for the delivered revision.

## Demo account (optional)

Run `npm run seed` to add synthetic examples if the demo account is absent. It never wipes existing accounts or tasks.

- Email: `demo@example.test`
- Password: `StudyFlowDemo!2026`

Use synthetic data for public demonstrations. **This ZIP contains your private local database: do not publish the data folder.**

## What this version honestly is

A local React/Express/SQLite application with explicit adaptive rules, editable keyword-based task templates, saved focus sessions, and an illustrated interactive companion. It does not use generative AI, learn your behavior with machine learning, synchronize external calendars, send closed-browser notifications, or run as a full game.

Moss is a custom layered SVG interpretation of the chosen concept, with lightweight animations rather than a 3D character. Growth is shown by a new sprout and then a flower; later feeds continue the growth counter. More habitat items and characters remain future work.

Automated logic, API, and React DOM interaction checks are provided. A real graphical browser could not be launched in the build environment; Safari/mobile visual and physical drag checks still need a short run on your Mac.
