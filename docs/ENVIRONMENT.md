
# Environment Configuration

StudyFlow Studio uses environment variables to configure its server and database.

## Configuration Variables

| Variable | Default | Purpose |
|---|---|---|
| DB_PATH | data/studyflow.sqlite | SQLite database location |
| PORT | 3000 | Express server port |
| TRUST_PROXY | 0 | Reverse proxy configuration |
| NODE_ENV | development | Application environment |
| PUBLIC_URL | http://localhost:3000 | Application base URL |

## Configuration Template

See [.env.example](../.env.example) for example configuration values.

The application provides defaults for local development. Environment variables can be supplied through the shell or hosting environment.

## Security

- Never commit private environment files.
- Never publish local databases or personal user data.
- Keep credentials outside source code.
- Use HTTPS and production environment settings when deploying publicly.

## Current Environment

StudyFlow Studio currently runs locally using Node.js, Express, React, and SQLite.

No external API keys or database services are required for the current implementation.

Public deployment remains a separate milestone.
