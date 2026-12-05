
# Contributing to StudyFlow Studio

## Development Workflow

StudyFlow Studio uses Git and GitHub to manage development and track changes.

- The `main` branch contains the stable version.
- The `development` branch is used for ongoing improvements.
- GitHub Issues track bugs, features, and planned improvements.
- Pull requests document changes before merging into main.

## Making Changes

1. Review the development roadmap and open issues.
2. Switch to the development branch.
3. Make the necessary changes.
4. Run the appropriate tests and code quality checks.
5. Commit changes using a descriptive commit message.
6. Push changes to GitHub.
7. Create a pull request into main.
8. Review the changes before merging.

## Code Quality

Before merging changes, run:

```bash
npm test
npm run lint
npm run format:check
npm run build
```

Use Prettier for consistent formatting and ESLint to identify code quality issues.

## Security and Privacy

- Never commit passwords, private credentials, or API keys.
- Do not commit local database files or personal user data.
- Use `.env.example` to document environment settings.
- Use synthetic data for testing and demonstrations.
- Maintain account-specific access to user data.

## Commit Messages

Commit messages should clearly describe the changes made.

Examples:

- Fix task deadline validation
- Improve adaptive planning logic
- Add API documentation
- Update environment configuration

## Project Management

Development priorities and future features are tracked using GitHub Issues and GitHub Projects.

[Development Roadmap](https://github.com/users/averellam/projects/1/views/2)

## Project Ownership

StudyFlow Studio is currently an individual CS360 project. These guidelines establish a consistent development process and support potential future collaboration.
