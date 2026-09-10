# Yansha Foundation Charter

> **Yansha Foundation is the shared essentials layer for Yansha applications.**

Foundation exists to make Yansha applications easier, safer, more consistent, more
beautiful, and cheaper to build. It is a foundation, not an operating system.

Status: **ACTIVE**. This document governs the architecture of this repository.

---

## 1. What Foundation Is

```text
YANSHA FOUNDATION

Software Essentials
├── @yansha-os/ui         premium reusable Yansha UI primitives + self-contained styling
├── @yansha-os/platform   small shared runtime/platform utilities
└── @yansha-os/contracts  genuinely shared contracts and types

Engineering Essentials
├── engineering principles        standards/core.md
├── security                      standards/security.md
├── dependency discipline         standards/dependencies.md
├── Git workflow                  standards/git.md
├── frontend practices            standards/frontend.md
├── backend practices             standards/backend.md
├── database practices            standards/database.md
├── testing                       standards/testing.md
└── CI/CD / deployment practices  standards/ci-cd.md
```

Software essentials are distributed as compiled npm packages. Engineering essentials are
distributed as canonical standards that Yansha repositories — and the AI coding agents
that work in them — apply consistently.

## 2. Core Purpose

> Make Yansha applications easier, safer, more consistent, more beautiful, and cheaper
> to build.

Foundation should NOT dictate complete application architecture. Foundation should NOT
turn applications into operating systems.

## 3. UI Philosophy

> Make conventional interfaces feel unmistakably Yansha without making them harder to
> understand.

The Yansha visual identity:

- deep charcoal / navy foundations;
- premium glass surfaces;
- electric cyan / holographic blue;
- restrained violet; restrained gold where meaningful;
- layered surfaces with refined edge lighting;
- subtle HUD-inspired framing;
- angular or clipped geometry where useful;
- excellent typography and spacing;
- meaningful state colors;
- polished transitions and excellent focus states;
- premium SVG details;
- accessible interaction.

Rejected:

- generic Tailwind-demo appearance;
- gratuitous neon, cyberpunk noise, excessive glow;
- fake telemetry and fake data;
- style that harms readability;
- animation for animation's sake.

**Not rejected:** familiar UX. Cards, sidebars, bottom navigation, tables, forms, and
settings pages are allowed. The standard is quality, not novelty.

## 4. Explicit Non-Goals

Foundation does NOT own:

- Living Spatial Interface architecture;
- semantic zoom;
- context engine;
- attention engine;
- adaptive workspace composition;
- operating-system shell behavior;
- Linux integration, Wayland, or compositor behavior;
- system-wide agent presence;
- Workshop;
- Middle Man orchestration;
- repo execution engine;
- application routing architecture;
- universal state machine;
- AI/LLM runtime;
- universal relationship graph.

Those may exist elsewhere later. This list is directional: if a concern would make
Foundation depend on the shape of any particular product, it does not belong here.

## 5. Dependency Direction

```text
Yansha OS (future, separate repository)
        │
        ▼  may depend on
Yansha Foundation (this repository)
        │
        ▼  may depend on
third-party essentials (React, date-fns, lucide-react, …)
```

- Yansha OS may eventually depend on Foundation.
- Foundation must never depend on Yansha OS.
- Foundation packages must never depend on a Yansha product, domain, or repository.

Historical note: an earlier research phase explored a context-reactive "Living Spatial
Interface" architecture. That research is preserved on the `feat/living-spatial-interface`
branch and is reserved for a future separate Yansha OS/Linux repository. It is not part
of Foundation and must not be merged into Foundation packages.

## 6. Package Law

The Phase 0B package contract is retained and enforced:

- three packages: `@yansha-os/contracts`, `@yansha-os/platform`, `@yansha-os/ui`;
- compiled `dist` + declarations, native ESM, explicit `exports`;
- exact artifact validation and exact-tarball consumer smoke testing;
- React is peer-owned by consumers; never bundled;
- UI CSS ships self-contained via `@yansha-os/ui/styles` (no consumer Tailwind, no
  consumer compilation of Foundation source);
- deliberate, version-checked release publication of the exact validated tarballs.

Do not create new runtime packages unless a concrete, evidence-backed need proves one
necessary. Do not freeze speculative APIs.

## 7. Engineering Standards Law

Foundation owns canonical general engineering knowledge in `standards/`. The standards
are compact, stack-aware but not framework-locked, and written so an AI coding agent can
apply them directly. `AGENTS.md` at the repository root routes agents to them.

Foundation standards do not override explicit repository-specific requirements; each
repository keeps ownership of its architecture, commands, exceptions, and domain truth.
