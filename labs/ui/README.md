# Yansha UI Laboratory

Private, non-published browser playground for prototyping and validating reusable
premium Yansha UI patterns before promoting them into `@yansha-os/ui`.

```text
labs/ui  →  LAB
@yansha-os/ui  →  FOUNDATION (only after evidence)
```

## Rules

- Never published; never enters package tarballs (`packages/*` only).
- Consumes `@yansha-os/ui` through its public workspace entrypoints only.
- Browser-only: no backend, no database, no authentication, no AI.
- Dependency-light: Vite + React + CSS + SVG. No motion frameworks, no graphics engines,
  no state managers.

## System Ring experiment

Right-click at the pointer position summons a persistent radial navigation ring
(`SystemRing`). It stays open until a destination is selected, the user clicks outside,
Escape is pressed, or Back is chosen from a nested level. Keyboard invocation is
supported; `Shift + right-click` preserves the native context menu; coarse-pointer
devices defer to conventional bottom navigation owned by the app.

Promotion into `@yansha-os/ui` happens only after the interaction, accessibility, and
packaging gates in the phase contract pass.

## Commands (repository root)

```text
pnpm lab:typecheck
pnpm lab:build
pnpm lab:dev
```
