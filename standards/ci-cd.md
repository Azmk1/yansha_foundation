# CI/CD Standard

## Validation

- CI should reproduce local validation: the same commands, not a divergent CI-only
  variant. If CI checks something, a developer can check it too.
- PR validation covers typecheck, tests, and build at minimum; artifact-producing repos
  additionally validate exact artifacts and consumer smoke.

## Builds and artifacts

- Builds deterministic: same input → same output. No timestamps, machine names, or
  random ordering baked into artifacts.
- **The artifact tested should match the artifact released.** Validate and publish the
  same bytes; never rebuild between validation and publication.
- Generated artifacts start from a clean output directory.

## Workflow hygiene

- Least-privilege workflow permissions (`contents: read` for validation jobs; explicit,
  minimal grants for release jobs).
- No secret exposure: secrets only in trusted steps, never echoed, never in logs.
- Safe release triggers: deliberate events with version verification, not broad patterns
  that any matching tag can fire.
- Pin third-party Actions to specific, trusted versions where supply-chain risk matters.

## Deployment

- Deployment health checks after release; a deploy is not done when the command exits.
- Rollback strategy exists and is rehearsed; shipping a fix forward is a choice, not the
  only option.

## Proportionality

- No bypassing validation merely for speed.
- Avoid huge CI complexity for tiny repositories: the pipeline should cost less than the
  confidence it buys.
- Cache deterministic, slow steps (dependency install) — cache correctness matters more
  than cache size.
