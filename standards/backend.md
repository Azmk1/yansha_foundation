# Backend Standard

Stack-aware, not framework-locked. Do not force REST/GraphQL/RPC globally; the contract
style is each repository's choice.

## Contracts and validation

- Explicit API contracts: types/schemas shared where possible (Foundation
  `@yansha-os/contracts` for cross-repo Yansha types).
- Validate at ingress, before domain logic runs. Untrusted input never reaches business
  logic unvalidated.

## Authorization

- Explicit authorization checks per resource and per action, enforced server-side.
- Authentication alone proves nothing about what a caller may do.

## Errors and reliability

- Predictable error shapes; clients should not parse prose to learn what failed.
- Idempotency for operations that can be retried (payments, webhooks, message handlers).
- Timeouts on every outbound call; retries with boundaries (attempts, backoff, jitter) —
  never unbounded retry loops.
- Rate/resource limits where abuse or runaway cost is possible.

## Architecture

- Separate domain logic from transport (handlers parse/validate, domain decides).
- Deterministic implementations before model inference: solve with code what can be
  solved with code.
- Observability: structured logs (no secrets), errors tracked, enough context to debug
  without re-running.

## External services

- Treat external integrations as untrusted and fallible: validate responses, handle
  partial failure, degrade gracefully.
- Keep credentials in secret storage, scoped to the minimum role.
