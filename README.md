# Yansha Foundation

**The shared essentials layer for Yansha applications** — premium reusable Yansha UI,
small shared runtime/platform utilities, genuinely shared contracts, and canonical
engineering standards that help AI coding agents work correctly across Yansha
repositories. See `docs/engineering/foundation-charter.md`.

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
| `@yansha-os/ui` | Shared visual primitives, design-system tokens, and navigation primitives (System Ring). |

## Engineering standards

Canonical engineering knowledge for Yansha repositories and AI coding agents lives in
`standards/` (see `AGENTS.md` for the routing contract).

## Runtime requirements

- **Node.js 24 LTS** (`engines.node` in `package.json`).
- **pnpm 10.17.0** (pinned in `package.json` via `packageManager`; the lockfile
  is canonical).

## Commands

```bash
pnpm install --frozen-lockfile   # reproducible install (never skip this for CI)
pnpm typecheck                   # typecheck every package
pnpm test                        # run the behavioral test suite (Vitest)
pnpm build                       # emit ESM/declarations and compiled UI CSS
pnpm pack:artifacts              # create the exact release tarballs
pnpm validate:packages           # inspect packed contents and export targets
pnpm smoke:consumer              # install and exercise those tarballs in a temporary consumer
```

Published UI styles are self-contained CSS; consumers import them directly:

```css
@import "@yansha-os/ui/styles";
```

The stylesheet supplies resilient system fallbacks through `--font-display` and `--font-body`.
Applications may override those variables; Foundation does not ship font binaries.

## UI laboratory

`labs/ui` is a private, non-published Vite playground for prototyping reusable Yansha UI
patterns (currently the System Ring) before they graduate into `@yansha-os/ui`:

```bash
pnpm lab:typecheck
pnpm lab:build
pnpm lab:dev
```

## Publishing

Packages are prepared for publication to the **public npm registry** (`registry.npmjs.org`) by a
published GitHub Release, via `.github/workflows/release.yml`. The owner must first create or
secure the `@yansha-os` npm organization scope and configure one npm trusted publisher for each
package, pointing at this repository and release workflow. Generated tarballs under
`release-artifacts/` are build output, never source-controlled content.

The repository currently has no `LICENSE` file. The owner must choose and add an
explicit license before broader open-source distribution.


Historical code and instructions live under `archive/` and `docs/archive/`.
Everything there is **historical** and does **not** define current repository
behavior. See [`archive/README.md`](archive/README.md).

## Maturity

Version `0.1.0`. Foundation is a small, deliberately minimal workspace; new
additions must justify their existence against the definition above.