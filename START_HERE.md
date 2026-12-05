
# StudyFlow Studio — Getting Started

## Requirements

- Node.js 22.13 or later (Node.js 24 LTS recommended)
- npm
- Git

## Installation

Clone the GitHub repository:

```bash
git clone https://github.com/averellam/StudyFlow_Studio.git
cd StudyFlow_Studio
```

Install dependencies, build the application, and start the server:

```bash
npm ci
npm run build
npm start
```

Open http://localhost:3000 in your browser.

Register a new account or sign in to an existing account.

SQLite is built into Node.js, so no external database service or API key is required.

## Feature Walkthrough

1. Create a task with a deadline, priority, category, and estimated duration.
2. Add custom task steps or use the suggested task breakdown.
3. Complete a step to update task progress and earn a Moss snack.
4. Generate a daily plan using your available time and energy level.
5. Start a focus session connected to a task.
6. Save your focus session to record progress.
7. Feed Moss using earned snacks.
8. Customize reminder preferences.

Changing a planned work date does not change the actual task deadline.

## Automated Testing

```bash
npm test
npm run lint
npm run format:check
npm audit
```

## Optional Demo Data

Run the following command to create synthetic demonstration data:

```bash
npm run seed
```

Use synthetic data for public demonstrations.

## Project Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Scope and Implementation Status](docs/SCOPE_STATUS.md)
- [Changes and Testing](docs/CHANGES_AND_TESTING.md)
- [Presentation and Demonstration](docs/DEMO_AND_PRESENTATION.md)
- [Development Roadmap](https://github.com/users/averellam/projects/1/views/2)

## Current Implementation

StudyFlow Studio is a React, Express, and SQLite web application with rule-based adaptive planning, editable task breakdowns, personalized reminders, persistent focus sessions, and an interactive digital companion.

Generative AI, external calendar synchronization, screenshot extraction, and browser activity tracking are future development features.

The application currently runs locally. Public deployment and final manual browser testing remain separate milestones.
