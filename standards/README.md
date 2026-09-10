# Yansha Engineering Standards

Canonical engineering knowledge for Yansha repositories and the AI coding agents that
work in them. Owned by Yansha Foundation; applied consistently across repositories.

- `core.md` — universal priorities, preservation laws, validation honesty, optimization discipline
- `security.md` — secrets, trust boundaries, authorization, least privilege, supply chain
- `dependencies.md` — the Yansha solution ladder and dependency review rules
- `git.md` — branches, commits, PRs, review, merge authority, conflicts, rollback
- `frontend.md` — semantics, accessibility, state, performance, Yansha UI law
- `backend.md` — contracts, validation, authorization, reliability, external services
- `database.md` — schema, migrations, integrity, access, truth vs derived data
- `testing.md` — what and how to test, artifact boundaries, honesty about results
- `ci-cd.md` — validation parity, deterministic artifacts, least privilege, deployment

## How standards are applied

Always applicable: `core.md`, `security.md`, `dependencies.md`, `git.md`.

Task-relevant: read `frontend.md`, `backend.md`, `database.md`, `testing.md`, or
`ci-cd.md` when the task touches those areas.

Foundation standards do not override explicit repository-specific requirements. Each
repository owns its architecture, commands, exceptions, and domain truth.

## Future distribution model (documented, not implemented)

```text
Foundation canonical standards
          ↓
repository profile (which standards apply)
          ↓
select applicable standards
          ↓
small tool-specific agent instructions
```

A deterministic sync/adoption tool may later distribute these instructions to Yansha
repositories. That tooling is deferred; do not build it speculatively.
