# Adopting Yansha Foundation

How an existing Yansha application adopts Foundation incrementally — without being
redesigned around it.

```text
UNDERSTAND
→ CLASSIFY
→ PRESERVE
→ ADOPT ONLY WHAT HELPS
→ VERIFY
```

**Existing working software is an asset, not a failure to conform.** Adoption never
requires a rewrite, and a repository that adopts nothing is not wrong.

## Layer 1 — Engineering standards

A repository can adopt the canonical standards in `../standards/` (rooted at
`AGENTS.md`) independently of any package:

- always-on: `core.md`, `security.md`, `dependencies.md`, `git.md`;
- task-relevant: `frontend.md`, `backend.md`, `database.md`, `testing.md`, `ci-cd.md`.

Adoption is copy-free: the standards are read and applied, and each repository keeps
its own architecture, commands, exceptions, and domain truth. Foundation standards do
not override explicit repository-specific requirements.

## Layer 2 — Package adoption

A repository may consume any of the published packages:

- `@yansha-os/ui` — visual primitives, tokens, navigation (`SystemRing`);
- `@yansha-os/platform` — runtime utilities (dates, JSON, deterministic RNG, hydration);
- `@yansha-os/contracts` — shared type contracts (`YanshaOSManifest`).

Adopt a package capability only when it replaces genuine duplication or provides clear
value. Do not adopt a package because it exists.

## Layer 3 — UI adoption

Do not redesign the whole app. Adopt Foundation UI selectively:

- shared tokens by importing `@yansha-os/ui/styles` (self-contained CSS; no consumer
  Tailwind, no source transpilation);
- individual primitives (`SystemPanel`, `SystemButton`, `StatusPill`, …) one surface at
  a time;
- `SystemRing` as desktop navigation where appropriate — the app owns its trigger
  surface, its routing behavior, and its own mobile navigation fallback;
- other reusable pieces only when useful.

> **Foundation fills gaps; it does not colonize repositories.**

## Verification

Whatever is adopted is verified like any other dependency: install, build, exercise the
adopted surfaces, and confirm behavior is unchanged for users.

---

## First real-consumer experiment: Sahwa

Sahwa is the intended first serious adopter. The experiment, when Sahwa undertakes it:

1. install the packages and import `@yansha-os/ui/styles`;
2. adopt one or two existing primitives on a low-risk surface;
3. mount `SystemRing` as desktop navigation with Sahwa's own navigation data;
4. keep Sahwa's conventional mobile bottom navigation as the coarse-pointer fallback
   (the ring defers itself on coarse-pointer devices);
5. wire ring selections to Sahwa's own routing — Foundation reports selections; it
   never owns navigation targets.

Sahwa's navigation hierarchy is consumer data and must not be encoded in Foundation.

**Status: not yet performed.** Nothing in this guide claims the Sahwa integration
works; it describes what Sahwa may test. Real adoption feedback flows back upstream:
generic problems become Foundation issues; product-specific ones stay in Sahwa.
