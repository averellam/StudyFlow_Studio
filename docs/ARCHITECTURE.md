# Architecture — StudyFlow + Moss

React/Vite frontend → authenticated Express JSON API → local SQLite. The same Express process serves built assets. No generative model, external calendar, or game engine is required.

## Data ownership

```mermaid
erDiagram
    USERS ||--o{ TASKS : owns
    USERS ||--o{ SESSIONS : authenticates
    USERS ||--o| PREFERENCES : configures
    USERS ||--o| WORKSPACES : saves
    USERS ||--o{ REWARDS : earns
    USERS ||--o{ INTERACTIONS : records
```

Tasks store validated JSON including steps with stable IDs, total estimate, actual focused minutes, due date, effort and planned work date. Workspaces store snack/feed counts, companion preference, time/energy, plan references, one active focus session and bounded recent focus history. Rewards are a unique (user_id, source) ledger independent of checkbox state.

`server/progress.js` creates additive tables and assigns IDs to old steps that lack them. Existing accounts/password hashes/tasks remain. Already-completed old work is not automatically rewarded during migration. Every API access uses the authenticated account.

## Progress and companion

```mermaid
flowchart TD
    A["Step or task completed"] --> B["Check reward source"]
    B --> C{"Already rewarded?"}
    C -->|Yes| D["Save progress only"]
    C -->|No| E["Add one snack"]
    E --> F["Drag or click Feed Moss"]
    F --> G["Consume snack and react"]
    G --> H["Save feed count and growth"]
```

A focus session of at least one whole minute has its own unique reward source. Rewards are motivational, not a secure measure of productivity. New tasks/steps may always be created, so this is not a competitive game anti-cheat design.

## Planning and elapsed work

A saved block records taskId, allocated minutes, workedAtPlan and explanation. The UI resolves current owned task data, removes completed/future-planned work from the visible plan, and subtracts saved focus minutes since allocation. The original plan remains stored across refresh until the user rebuilds or reorders it. Rebuilding uses current unfinished work and preferences.

Focus start creates a server timestamp and marks the chosen task In Progress. Pause/resume update accumulated elapsed milliseconds. Finish caps elapsed time at the chosen duration, records whole minutes and clears the active session. A repeated finish returns an error and cannot reward twice. It measures elapsed session time, not attention or whether work was actually completed.

## Reminder semantics

Delivery checks use preference windows and cooldowns and record a shown event. The current-reminders endpoint supplies visible eligible nudges after reload without resetting delivery timestamps. Mute, completion and future snooze suppress them. Dismiss stores a suppression for the preference cooldown and records a dismissal event. Reminders require the signed-in app to remain open; there are no email or system pushes.

## Security and deployment limits

Password hashes, random session tokens stored as hashes, HttpOnly/SameSite cookies, ownership restrictions, JSON size limits, validation, rate limiting and Helmet headers are retained. Production cookies require HTTPS. Local development disables HTTPS asset upgrading to avoid the reported Safari TLS blank page.

SQLite is an explicit deviation from the proposed PostgreSQL stack. Production needs persistent storage, HTTPS and an appropriate deployment configuration. This class build is designed for one Node process. Graphical browser review, production hosting and broader accessibility auditing are separate remaining checks.
