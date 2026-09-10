# Frontend Standard

Stack-aware, not framework-locked. Framework-specific rules live in each repository.

## Structure and semantics

- Semantic HTML first: real headings, lists, buttons, links, forms, landmarks.
- Native browser behavior is the default; override it only with strong value (and see
  "native behavior" below).
- Progressive enhancement: core content and actions should work without the extra JS
  where practical.

## Accessibility

- Keyboard access for everything interactive; visible focus; logical focus order; no
  keyboard traps.
- Never communicate state by color alone — pair with text, icon, or position.
- Respect `prefers-reduced-motion`; reduced motion must not remove meaning.
- Readable typography and sufficient contrast.
- Touch targets sized for fingers; responsive reflow without horizontal page overflow.

## State and rendering

- Predictable state: loading, error, and empty states designed, not incidental.
- Avoid unnecessary client hydration and unnecessary global state; local state first.
- Component reuse over copy-paste; shared primitives live in the design system
  (`@yansha-os/ui` for Yansha UI).

## Performance

- Reasonable DOM complexity; avoid deeply nested wrapper soup.
- Image and font discipline: correct formats, dimensions, `font-display`, subsetting
  where useful.
- Ship what the view needs; avoid eager-loading entire libraries for one function.

## Yansha UI law

- Premium visual quality must never reduce usability.
- Glass, glow, and geometry come from the design tokens; do not invent parallel styling
  systems per app.
- Motion explains state change; it is never decoration, and it is always interruptible
  by reduced-motion preference.

## Native behavior

- Do not break scrolling, text selection, or native context menus on editable content.
- If an interaction overrides a native gesture (right-click, long-press, wheel), provide
  an escape hatch back to native behavior and a keyboard equivalent.
