# Architecture

SignalOps uses a modular Express backend with a strict route-controller-service-model flow and a React frontend that calls the API through the same tenant-scoped routes.

```text
HTTP request
  -> route
  -> validation middleware
  -> controller
  -> service
  -> Mongoose model
  -> ApiResponse / ApiError
```

The backend is organized by feature modules under `backend/src/modules`. Cross-cutting concerns live under `backend/src/common`, while MongoDB models live under `backend/src/models`.

## Runtime Components

- API server: handles auth, tenant resources, ingestion, alert, and incident APIs.
- React console: gives operators one place to register services, generate ingestion keys, submit log events, manage rules, acknowledge alerts, and drive incident timelines.
- MongoDB: stores users, organizations, services, logs, alerts, incidents, and timelines.
- Memory demo server: starts an in-memory MongoDB instance for interview-friendly local demos.
- Optional Redis/BullMQ worker path: queues alert-evaluation jobs after log ingestion for production-style background processing.

## Tenancy

Every organization-scoped query includes `organizationId`. Users gain access through organization ownership, direct membership, or embedded team membership.
