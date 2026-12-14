# SignalOps

SignalOps is an AI-ready incident management and observability platform for engineering teams. It connects service log ingestion, threshold alert rules, automatic incident creation, and timeline evidence into one browser-based operations console inspired by PagerDuty, Datadog alerts, and Incident.io.

The project is designed to be easy to explain in interviews. The default local demo runs with normal npm commands and an in-memory MongoDB database, so you can show the full workflow without installing or explaining extra infrastructure tools.

## What Works Today

- JWT authentication with refresh-token rotation and server-side logout
- Multi-tenant organizations, teams, and services
- Per-service ingestion API keys with one-time raw key display
- Log ingestion through `X-SignalOps-Api-Key`
- Local synchronous alert evaluation for a simple demo flow
- Optional Redis/BullMQ worker architecture for production-style background processing
- Threshold alert rules with deduplicated alerts
- Automatic incident creation from fired alerts
- Append-only incident timeline for creation, linked alerts, comments, and status changes
- React operations console connected to real backend APIs
- Jest + Supertest integration tests on MongoDB Memory Server
- GitHub Actions CI for backend lint/tests and frontend production build

## Tech Stack

| Area | Technology |
| --- | --- |
| API | Node.js, Express |
| Database | MongoDB, Mongoose, MongoDB Memory Server for local demo/tests |
| Background jobs | BullMQ/Redis architecture, optional outside demo mode |
| Auth | JWT, bcryptjs |
| Validation | Zod |
| Frontend | React, Vite, lucide-react |
| Tests | Jest, Supertest, mongodb-memory-server |
| CI | GitHub Actions |
| Future AI | OpenAI API-ready schema/docs, not active in the MVP |

## Repository Structure

```text
signalops/
  backend/              Express API, demo server, worker, models, tests
  frontend/             React/Vite operations console
  docs/                 Architecture, API, auth, database, queue, lifecycle notes
  .github/workflows/    CI pipeline
```

## Prerequisites

- Node.js 22 or compatible current LTS
- npm
- Git
- VS Code

No extra infrastructure setup is required for the recommended local demo.

## Quick Start For Interview Demo

Install backend dependencies:

```bash
cd backend
npm install
copy .env.example .env
```

Install frontend dependencies:

```bash
cd ../frontend
npm install
copy .env.example .env
```

Start the backend with in-memory demo data:

```bash
cd ../backend
npm run dev:memory
```

This starts the API at:

```text
http://localhost:5000
```

It also starts an in-memory MongoDB instance. Data resets when the backend process stops.

Start the frontend in a second terminal:

```bash
cd frontend
npm run dev
```

Open:

```text
http://localhost:3000
```

Health check:

```bash
curl http://localhost:5000/api/v1/health
```

## Demo Walkthrough

Use this flow for portfolio demos, placement interviews, or recruiter walkthroughs:

1. Register a new user.
2. Create an organization, for example `Acme Infra`.
3. Create a service, for example `Payments API`.
4. Generate a service API key and copy the one-time raw key.
5. Create an alert rule:
   - Level: `error`
   - Threshold: `1`
   - Window: `5`
   - Severity: `high` or `critical`
6. Submit a log event from the ingestion panel using the generated API key.
7. Verify that an alert appears.
8. Open the generated incident.
9. Update incident status through `acknowledged`, `investigating`, and `resolved`.
10. Add a timeline comment to show the audit trail.

## How To Explain The Backend In Interviews

For the demo, SignalOps evaluates alert rules synchronously after log ingestion. That keeps the project easy to run locally.

For a production-style architecture, the codebase also includes a BullMQ worker path. In that setup, ingestion saves the log event quickly, queues an alert-evaluation job, and a worker processes alerts/incidents in the background. You can explain this as an architecture extension without needing it for the local demo.

## Optional Persistent Local Mode

If you want data to remain after restarting the backend, install MongoDB locally and run:

```bash
cd backend
npm run dev
```

The default local database URI is:

```text
mongodb://localhost:27017/signalops
```

If you also have Redis installed locally, you can run the background worker in another terminal:

```bash
cd backend
npm run worker:alerts
```

This optional mode is useful for discussing background job processing, but it is not required for the interview demo.

## API Overview

Auth:

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`

Tenant resources:

- `/api/v1/organizations`
- `/api/v1/organizations/:organizationId/teams`
- `/api/v1/organizations/:organizationId/services`
- `/api/v1/organizations/:organizationId/services/:serviceId/api-keys`

Incident workflow:

- `POST /api/v1/ingestion/events`
- `/api/v1/organizations/:organizationId/alert-rules`
- `/api/v1/organizations/:organizationId/alerts`
- `/api/v1/organizations/:organizationId/incidents`
- `/api/v1/organizations/:organizationId/incidents/:incidentId/timeline`

## Development Checks

Backend:

```bash
cd backend
npm run lint
npm test
```

Frontend:

```bash
cd frontend
npm run build
```

The backend test suite uses MongoDB Memory Server, so no external database service is required for tests.

## Documentation

Architecture and design notes are in `docs/`:

- `docs/architecture.md`
- `docs/api-design.md`
- `docs/auth-design.md`
- `docs/database-design.md`
- `docs/queue-design.md`
- `docs/incident-lifecycle.md`
- `docs/product-scope.md`
- `docs/ai-design.md`
- `docs/tradeoffs.md`

## Project Status

SignalOps is suitable as a resume-ready full-stack MVP. It demonstrates backend architecture, authentication, multi-tenancy, incident lifecycle modeling, frontend/API integration, tests, CI, and a production-style path for background processing.

Before a real production deployment, the project would still need deployment-specific secrets, hosted infrastructure, operational monitoring, rate limiting, and security hardening.
