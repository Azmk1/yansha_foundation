# Core Engineering Principles

Priority order. When principles conflict, the higher one wins.

```text
correctness
→ security
→ behavioral compatibility
→ simplicity
→ resource efficiency
→ performance optimization
```

## Understand before changing

- Read the surrounding code, docs, and tests before editing.
- Inspect the existing architecture and available commands; do not assume.
- Distinguish observed facts from assumptions, and say which is which.

## Preserve what works

- **Existing working software is an asset, not a failure to conform.**
- Preserve working behavior unless the task explicitly changes it.
- Avoid broad rewrites; make scoped changes.
- Never discard, overwrite, stash, or commit changes you did not make.
- In brownfield repositories, adopt incrementally:

```text
UNDERSTAND → CLASSIFY → PRESERVE → FILL GAPS → MIGRATE INCREMENTALLY → VERIFY
```

## Honesty about validation

- Never fabricate validation. Never claim something passed without running it.
- Run the relevant existing checks (typecheck, tests, build) before declaring completion.
- Report failures as failures. Do not bury or reframe them.

## Uncertainty and destructive operations

- Stop destructive operations (deletes, resets, force-push, data loss) when intent is
  uncertain; ask instead of guessing.
- When two plausible interpretations exist, prefer the reversible one and state the
  choice.

## Optimization discipline

- Never spend compute, memory, bandwidth, tokens, storage, dependency weight, developer
  effort, or architectural complexity unless it creates measurable value.
- Measure before optimizing. Do not optimize blindly or speculatively.
- Prefer the cheapest correct layer (see `dependencies.md`).
