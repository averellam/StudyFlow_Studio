
# StudyFlow Studio — API Documentation

## Overview

StudyFlow uses a REST API built with Express to connect the React frontend to the SQLite database.

Base URL: http://localhost:3000

Protected endpoints require an authenticated session. Users can only access their own account data.

## Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/register | Register a new account |
| POST | /api/login | Sign in |
| POST | /api/logout | End the current session |
| GET | /api/me | Retrieve the authenticated user |

## Task Management

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/tasks | Retrieve the user's tasks |
| POST | /api/tasks | Create a task |
| PATCH | /api/tasks/:id | Update an existing task |
| DELETE | /api/tasks/:id | Delete a task |

## User Preferences

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/preferences | Retrieve user preferences |
| PUT | /api/preferences | Update user preferences |

## Reminders

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/reminders/check | Check reminder eligibility |
| GET | /api/reminders/current | Retrieve current reminders |
| POST | /api/reminders/:id/dismiss | Dismiss a reminder |

## Workspace

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/workspace | Retrieve saved workspace data |
| PUT | /api/workspace | Update workspace data |

## Moss Companion

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/companion/feed | Feed Moss using earned rewards |

## Focus Sessions

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/focus/start | Start a task-linked focus session |
| POST | /api/focus/:action | Perform a supported focus session action |

## Additional Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/interactions | Retrieve recorded interactions |
| POST | /api/demo-seed | Generate demonstration data |

## Security

- Passwords are hashed using bcrypt.
- Authentication uses HttpOnly session cookies.
- Protected routes require authentication.
- Database operations restrict access to account-owned data.
- User input is validated on the server.
- Authentication requests are rate limited.
- Unexpected server errors return a general error message.

## Source Code

- [Main API routes](../server/app.js)
- [Workspace, rewards, and focus routes](../server/progress.js)
- [Database configuration](../server/db.js)
- [Frontend API client](../src/api.js)
- [Automated tests](../tests/)

## Testing

The API is covered by automated tests for authentication, task management, data isolation, validation, reminders, rewards, and focus sessions.

On December 5, 2026, the project passed all 14 automated tests with zero failures.

## Current Scope

The API supports the current local application. External calendar integrations, screenshot processing, and browser activity tracking are planned future additions.
