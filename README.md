# Yansha Foundation

Shared technology whose demonstrated reuse, interoperability, or
engineering-policy value justifies centralized ownership across Yansha products.

## What this is NOT

Yansha Foundation is not:

- a product application;
- a generic dumping ground for anything that might be reused someday;
- an AI orchestration system;
- Middle Man;
- a home for domain-specific business logic.

## Active workspace packages

| Package | Purpose |
| --- | --- |
| `@yansha-os/contracts` | Shared type contracts, including the `YanshaOSManifest`. |
| `@yansha-os/platform` | Generic runtime utilities (dates, JSON, RNG, hydration, clock). |
| `@yansha-os/ui` | Shared visual primitives and design-system tokens. |

## Runtime requirements

- **Node.js 24 LTS** (`engines.node` in `package.json`).
- **pnpm 10.17.0** (pinned in `package.json` via `packageManager`; the lockfile
  is canonical).

## Commands

```bash
pnpm install --frozen-lockfile   # reproducible install (never skip this for CI)
pnpm typecheck                   # typecheck every package
pnpm test                        # run the behavioral test suite (Vitest)
```

## Publishing

Packages publish to **GitHub Packages** (`npm.pkg.github.com`) on a `v*` tag
push, via `.github/workflows/release.yml`. Generated tarballs under
`release-artifacts/` are build output, never source-controlled content.

## Archived material

Historical code and instructions live under `archive/` and `docs/archive/`.
Everything there is **historical** and does **not** define current repository
behavior. See [`archive/README.md`](archive/README.md).

## Maturity

Version `0.1.0`. Foundation is a small, deliberately minimal workspace; new
additions must justify their existence against the definition above.