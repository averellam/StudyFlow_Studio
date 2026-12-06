# Studio visual update

See **VISUAL_UPDATE.md** for the new visual layout and **TEST_RESULTS.txt** for the current automated results. On Tasks, open **•••** to edit, start focus, plan work for tomorrow, or delete. The optional **Quick tour** is in the top bar.

# Testing notes → changes in the Moss edition

These are implementation changes, not a claim that a human has performed every browser check. Run the short acceptance walkthrough on the Mac used to present.

| Your observation | Change / decision | How to check |
|---|---|---|
| Login/signup/signout, name, private tasks worked | Preserved; original ownership tests retained | Sign into two accounts; tasks and rewards must differ |
| Blank/space names and zero minutes | Required title and positive duration; server rejects invalid values too | Try spaces, zero, invalid date |
| Edit, delete, cancel worked | Preserved; deleting updates the visible plan | Cancel deletion, then delete a disposable task |
| Category filtering works but status filtering needed | Active / Not Started / In Progress / Completed / All views added | Complete a task; find it under Completed |
| Completed remains at top | Active is the default Tasks view; completion remains available as history | Switch between Active and Completed |
| Step ticks do not affect status | First completed step starts the task; all finished steps offer completion, more steps, or keeping in progress | Tick one, then every step |
| No way to add more small steps | Add my own step, edit/remove controls, and saved completed-step history | Finish existing steps and add another |
| Suggest steps repeats and ignores description | Uses title plus description keywords, including grocery/laundry/study/writing/code/presentation/meeting templates; duplicates are not appended; no fake AI | Compare grocery vs study description; click twice; existing ticks must remain |
| Generic/empty description still gets steps | Intentional editable fallback; description remains optional | Create a named task with no description; inspect template disclaimer |
| Must save the editor | Retained explicitly; changing draft steps does not silently overwrite the task | Cancel an edit, then reopen |
| Tomorrow silently changes due date | Work on tomorrow changes only workDate; deadline stays unchanged | Record the due date, click tomorrow, compare |
| Highest-priority task moves unexpectedly | Sorting now consistently explains deadline-first, priority as tie-breaker; low-energy planner has an explicit effort adjustment after urgent work | Compare tasks with different deadlines and read plan reasons |
| Break down always opens one task | Dashboard invites time/energy planning; task editing is explicit, and helper has Choose a task action | Go to Tasks and edit the intended task |
| Plan ignores unfinished portion | Partial blocks show estimated remainder; footer totals unfinished minutes outside allocations | Make a 15-minute plan for a 45-minute task |
| Start task shows same/reset screen | Starts the selected task's persisted focus session and retains the plan | Start, return to Planner, reload, check title |
| Refresh goes Home | Page is stored in the URL hash and restored; server stores plan/session | Reload while on Planner or Focus |
| Focus timer is unrelated/fixed | Task choice, configurable 1–120 minute sessions, pause/resume, save actual elapsed whole minutes, history | Start a 1-minute session and save after completion |
| Muted reminders have no indicator | Muted/snoozed/work-date badges on tasks | Mute then inspect the task row |
| Reminder preferences hard to find | Settings retain intensity explanation; reminders are near the top of the workspace | Save intensity, then view deadline nudges |
| Nudge disappears after reload | Current eligible reminders are fetched separately from delivery cooldown; dismiss is stored as a temporary suppression | Reload, dismiss, reload again |
| Success banners stay forever | Routine success notices clear after five seconds; errors remain actionable | Save a task and wait |
| Links are plain text | HTTP/HTTPS links in descriptions open in a separate tab safely | Add https://example.com to a task |
| Calendar isn't a calendar | Navigation renamed Deadlines; no false calendar-grid claim | Open Deadlines |
| Welcome panel is too large | Replaced by time/energy inputs, useful next step, and Moss; duplicate planning wording reduced | Inspect Home at desktop and phone widths |
| App does not feel adaptive | Available time, energy, effort, real deadlines, planned work dates, saved focus minutes and unfinished steps now affect the next block; reasons are shown | Use the presentation scenario below |

## Moss acceptance checks

1. An unfinished step earns one snack the first time it is checked. Rechecking the same saved step earns no extra snack.
2. A completed task earns one snack once, independently of its steps.
3. A saved focus session earns one snack if at least one whole minute was focused. Saving twice or supplying a fake balance must not work.
4. Drag berry/apple/biscuit to Moss, or select one and click Feed Moss. Each feed consumes one snack; treat choice is cosmetic, not separate inventory.
5. Moss reacts, a sprout appears after three feeds, a flower after six. Subsequent feeds continue the growth counter; a large decoration shop is not implemented.
6. Refresh or sign out/in. Snacks, feeds, plan, focus session and history survive under the same account.
7. Empty inventory disables feeding. No overdue/absence penalty exists. Turn off Moss in Settings for a plainer workspace.

## Manual Mac checks still needed

- Safari: open HTTP localhost:3000, login, navigate, feed, and drag a snack physically.
- Phone-sized window: no sideways page scrolling; controls readable; Feed Moss works without dragging.
- Keyboard: visible focus, task dialog labels, Escape to close, and Tab staying inside the dialog.
- Brief real-time focus check: pause/reload/resume; save after one minute; confirm the task estimate reduces by one.
- Database retention: sign in with the existing account and inspect the tasks from your test session.

## Adaptive demonstration

Create an unfinished 45-minute task due soon with effort High and a separate lower-effort task due later. Build Low-energy/15-minute plan, then High-energy/45-minute plan. Urgent overdue/due-today tasks are protected; Low-energy prefers easier nonurgent tasks. Show explanations and leftover work. Start a block, save real focus, show the reduced estimate and snack, then feed Moss. Work on tomorrow must never extend the actual deadline.

## Automated Testing Evidence

**Date:** December 5, 2026

All 14 automated tests passed with zero failures. ESLint, Prettier, the production build, and the dependency security audit also passed successfully.

![Automated testing and code quality verification](screenshots/automated-testing.png)

[View detailed test results](TEST_RESULTS.txt)

Manual browser testing and responsive design verification remain separate testing activities.

## Manual Browser Testing — December 5, 2026

### Desktop Layout
The desktop homepage was visually verified in Safari.

![Desktop homepage](screenshots/empty-state.png)

### Adaptive Planning
The planner was tested with 60 available minutes and low energy. It generated two 10-minute work blocks, prioritized the earlier deadline, and displayed remaining estimated work.

![Adaptive planner](screenshots/adaptive-planner.png)

### Responsive Layout
The website was tested using Safari Responsive Design Mode at 393 × 852 and 430 × 932.

![Mobile layout](screenshots/mobile-layout.png)

![Mobile Plus layout](screenshots/mobile-plus-layout.png)

### Reward System
Completing tasks earned snacks, and feeding Moss successfully consumed a snack and updated growth progress.

![Reward system](screenshots/mobile-reward-system.png)

![Feeding Moss](screenshots/mobile-feeding-moss.png)

### Known Issue
Task row controls overlap at narrow screen widths. This issue remains open for a future responsive layout correction.

![Layout issue](screenshots/layout-debug.png)
