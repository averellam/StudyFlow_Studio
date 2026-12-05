# Adaptive Digital Student Assistant — CS 360

## Project purpose
Build a web-based digital assistant that helps students manage school, work, and personal tasks. It will suggest what to work on first using deadlines, priorities, and estimated task duration. It will also provide a daily briefing, reminders, and a simple question-and-answer assistant.

## Current starting point (from the existing project's README; verify in the running app)
- React/Vite frontend is set up.
- The previous planner prototype reports a dashboard, task creation/deletion, categories, priorities, status updates, and localStorage persistence.
- These are **prototype features to review and adapt**, not yet verified features of the new assistant.
- Authentication, backend, PostgreSQL, assistant recommendations, and reminders are not yet implemented according to the README.

## Development checklist — in build order
- [ ] 1. Review the existing `src` code and verify the prototype runs.
- [ ] 2. Rename and redesign the frontend as the Digital Student Assistant.
- [ ] 3. Complete task creation/editing/deletion, descriptions, deadlines, priorities, and durations.
- [ ] 4. Add a daily briefing and rule-based task ordering.
- [ ] 5. Create an Express backend with task API endpoints.
- [ ] 6. Connect PostgreSQL and save tasks per user.
- [ ] 7. Add registration/login and protect user data.
- [ ] 8. Implement adjustable adaptive reminders and rescheduling.
- [ ] 9. Add a simple assistant interface for predefined task questions.
- [ ] 10. Test, document, deploy, and rehearse the demo.

## Professor presentation — what to show
1. **Code and GitHub:** Open the repository and show the key files and a working feature.
2. **What works:** Demonstrate only features verified in the running app.
3. **What remains:** Use the checklist above; point to specific unfinished items.
4. **Biggest challenge:** Describe a challenge you actually encountered (for example, translating adaptive planning ideas into specific rules). Do not claim a coding problem you haven't experienced.
5. **Timeline:** Give estimates after reviewing the source code and available work hours; explain which features are essential and which can be deferred.
6. **Brightspace:** Check the exact assignment instructions and submission deadline.

## Plain-English code explanations to prepare
- **React components:** Pieces of the interface, like the dashboard or task form.
- **State:** Information the interface remembers while you use it.
- **localStorage:** Saves prototype tasks in this browser, not in a shared database.
- **Express API (planned):** The backend that receives and processes requests.
- **PostgreSQL (planned):** The database that stores each user's tasks.
- **Rule-based assistant (planned):** Code that uses deadlines and priorities to make recommendations; it is not a general AI chatbot.

## Scope guardrail
Build a useful rule-based assistant first. Voice commands, advanced AI, automatic syllabus interpretation, third-party calendar integration, and mobile apps are outside the initial scope.

## Working method
One change at a time: receive one file or instruction, put it in the specified location, confirm completion, and then continue. Add plain-English comments to code and practice explaining each important feature.
