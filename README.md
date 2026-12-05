
# StudyFlow Studio

A student-focused planning assistant designed to reduce overwhelm and make everyday responsibilities more manageable.

## Project Overview

StudyFlow Studio is a CS360 software development project that helps students organize responsibilities, prioritize deadlines, and create realistic plans based on their available time and energy.

Unlike traditional task managers, StudyFlow focuses on helping users decide what to work on next rather than simply displaying a list of responsibilities.

Moss, an interactive digital companion, encourages consistent progress through positive reinforcement without penalizing users for missed tasks or inactivity.

## Current Features

- User registration, login, and logout
- Account-specific task and workspace management
- Task categorization, priorities, deadlines, and statuses
- Rule-based adaptive daily planning
- Energy and time-based task recommendations
- Editable task breakdown suggestions
- Task-linked focus timer and session history
- Personalized reminders
- Interactive Moss companion and reward system
- Persistent task and workspace data
- Responsive user interface

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend interface |
| JavaScript | Application logic |
| Vite | Development and build tooling |
| Node.js | Server runtime |
| Express | Backend and REST API |
| SQLite | Persistent database |
| bcryptjs | Password hashing |
| Helmet | HTTP security headers |
| ESLint | Code quality checks |
| Prettier | Code formatting |
| Git and GitHub | Version control and project management |

## Getting Started

### Requirements

- Node.js 22.13 or later
- npm
- Git

Node.js 24 LTS is recommended.

### Installation

Clone the repository:

```bash
git clone https://github.com/averellam/StudyFlow_Studio.git
cd StudyFlow_Studio
```

Install dependencies and build the application:

```bash
npm ci
npm run build
npm start
```

Open http://localhost:3000 in your browser.

Register a new account to begin using StudyFlow.

See [START_HERE.md](START_HERE.md) for additional setup instructions and a feature walkthrough.

## Available Commands

| Command | Description |
|---|---|
| npm ci | Install project dependencies |
| npm run dev | Start the Vite development server |
| npm run server | Start the backend in watch mode |
| npm run build | Build the React application |
| npm start | Start the Express application |
| npm test | Run automated tests |
| npm run lint | Check code quality |
| npm run format | Format source code |
| npm run format:check | Verify code formatting |
| npm run seed | Create optional synthetic demonstration data |

## Adaptive Planning

StudyFlow uses rule-based decision logic rather than generative AI or machine learning.

The planning system considers:

- Task deadlines
- Priority levels
- Available time
- Self-reported energy
- Remaining task duration
- Task completion status
- Planned work dates

Completed tasks are excluded. Overdue and due-today tasks receive priority. Low-energy planning favors manageable tasks after urgent responsibilities are considered.

Work blocks are capped at 10, 25, or 50 minutes depending on the selected energy level, available time, and remaining task duration.

Users can rebuild their plans, adjust work dates, and review why tasks were recommended. Changing a planned work date does not change the actual deadline.

## Moss Companion

Moss provides positive reinforcement through an interactive reward system.

Users earn snacks by completing task steps, completing tasks, or saving eligible focus sessions. Snacks can be used to feed Moss and support its growth.

The reward system prevents duplicate rewards for the same completed activity. Users are not penalized for overdue tasks or time away from the application.

## Project Structure

| File or Directory | Purpose |
|---|---|
| src/main.jsx | Main application interface |
| src/logic.js | Planning, ranking, reminders, and task breakdown logic |
| src/Moss.jsx | Interactive companion |
| src/Focus.jsx | Focus timer and session history |
| src/api.js | Frontend API communication |
| server/app.js | Authentication, validation, and API routes |
| server/progress.js | Workspace, rewards, and focus management |
| server/db.js | SQLite database configuration |
| server/migrations/ | Database schema and migrations |
| tests/ | Automated regression tests |
| docs/ | Project documentation |
| public/ | Public assets |

## Data and Security

StudyFlow stores application data in a local SQLite database.

Security measures include:

- Password hashing with bcrypt
- HttpOnly session cookies
- Server-side session token hashing
- Account-specific data access
- Input validation
- Rate limiting
- Security headers
- Server-side reward verification

Local databases, environment files, generated builds, and installed dependencies are excluded from version control.

An `.env.example` file documents available environment configuration settings.

Production deployment requires HTTPS, appropriate environment configuration, and persistent database storage.

## Testing and Code Quality

Verification performed on December 5, 2026:

| Check | Result |
|---|---|
| Automated tests | 14 passed, 0 failed |
| ESLint | No errors or warnings |
| npm audit | 0 reported vulnerabilities |

Automated tests cover authentication, data isolation, task management, adaptive planning, reminders, rewards, focus sessions, and React DOM interactions.

Manual browser and responsive layout testing remain part of final acceptance testing.

## Version Control

The project uses Git and GitHub to manage source code and development progress.

- `main`: Stable project version
- `development`: Ongoing improvements
- Pull requests: Review and merge project changes
- GitHub Issues: Track features and improvements
- GitHub Projects: Organize development progress

[View the development roadmap](https://github.com/users/averellam/projects/1/views/2)

## Project Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Project Plan](PROJECT_PLAN.md)
- [Scope and Implementation Status](docs/SCOPE_STATUS.md)
- [Changes and Testing](docs/CHANGES_AND_TESTING.md)
- [Presentation and Demonstration](docs/DEMO_AND_PRESENTATION.md)

## Current Limitations and Future Development

StudyFlow is currently a functional local web application.

SQLite was selected instead of the originally proposed PostgreSQL database to simplify development and local setup for this project milestone.

Future development includes:

- Screenshot-to-task extraction
- PDF and syllabus scanning
- Assignment document and resource attachments
- Improved context-specific task breakdown
- Floating browser companion
- Opt-in browser activity tracking
- External calendar integration
- Public web deployment

These features are tracked separately in the development roadmap and are not presented as completed functionality.

## Author

Averella McClean

CS360 — Final Software Development Project

Medgar Evers College
