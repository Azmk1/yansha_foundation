# Database Standard

Stack-aware, not engine- or ORM-locked.

## Schema and migrations

- Schema ownership is explicit: one canonical definition of truth per data domain.
- Migrations are versioned, reviewable code. Every migration is written with rollback
  thinking: how do we undo or forward-fix this if it goes wrong?
- Destructive migrations (drops, column narrowing, data transforms) require explicit
  review — never silently drop data.
- Prefer additive, back-compatible migration steps; expand/migrate/contract for risky
  changes.
- Make migrations idempotent where appropriate (guard on existence).

## Integrity

- Enforce invariants in the database where possible: constraints, foreign keys, unique
  indexes, `NOT NULL`.
- Transactions around multi-step writes; know the isolation level you rely on.
- Indexes come from real access patterns, verified with actual queries — not guesses.

## Access

- Parameterized access always (see `security.md`).
- Server-side authorization for every data path clients can reach; row-level rules where
  the engine supports them.
- Least-privilege roles per service.

## Truth vs derived data

- Distinguish canonical truth from derived/cache data. Caches are rebuildable; canonical
  data is not.
- Backups where the data matters, with restore actually tested — an untested backup is a
  hypothesis.
