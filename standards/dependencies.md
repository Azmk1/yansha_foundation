# Dependency Standard

## The Yansha solution ladder

When solving a problem, try the layers in order. Descend only when the previous layer
genuinely cannot:

```text
 1. existing implementation
 2. existing repository utility
 3. Foundation primitive
 4. native platform/runtime capability
 5. tiny deterministic implementation
 6. existing dependency
 7. new small dependency
 8. new large dependency
 9. external network/service
10. AI/model inference
```

This is a decision heuristic, not an absolute prohibition. But the burden of proof is on
the dependency.

## Before adding a dependency, answer

- Does existing code already solve this?
- Can the platform solve it (browser APIs, Node built-ins, CSS, TypeScript)?
- What is the maintenance burden — who upgrades it, who fixes it when it breaks?
- What is the runtime and bundle cost, including transitive dependencies?
- What is the security surface (install scripts, versions, maintainers)?
- Is it compatible with the runtimes and frameworks already in use?
- What is the actual feature value — would a tiny deterministic implementation do?

Do not add dependencies merely because they are popular.

## Rules of thumb

- Pin workspace/package manager behavior explicitly (`packageManager`, lockfiles,
  `engines`).
- Prefer dependencies with real types or good type definitions.
- Prefer dependencies that are tree-shakeable ESM for frontend code.
- Check `scripts` in a dependency's package for postinstall surprises before adopting.
- One strong dependency is better than three overlapping ones; remove what you replace.

## In packages others consume (e.g. Foundation)

- Consumer-runtime dependencies must pull real weight; everything else is `devDependencies`.
- Framework ownership stays with the consumer (peer dependencies), never bundled copies.
- Adding a runtime dependency to a published package is a contract change: measure the
  artifact and validate the exact tarball.
