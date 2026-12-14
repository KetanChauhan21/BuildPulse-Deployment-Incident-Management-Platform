# Queue Design

The interview/demo mode evaluates alert rules synchronously after log ingestion. This keeps the project easy to run with normal npm commands and no external queue service.

For a production-style setup, log ingestion can push alert evaluation into BullMQ:

```text
POST /api/v1/ingestion/events
  -> save LogEvent
  -> enqueue alert-evaluation job
  -> worker counts matching events in the rule window
  -> create/update Alert
  -> create linked Incident
  -> append IncidentTimeline events
```

Jobs retry three times with exponential backoff in queued mode. Test mode and memory demo mode run alert evaluation synchronously to keep the workflow deterministic.

In local development, if Redis is unavailable after a log event is saved, the backend falls back to synchronous alert evaluation. In production, Redis queue failures are treated as service errors because asynchronous evaluation is required for reliable operation.
