"use client";

// System Ring — persistent radial navigation.
//
// Right-click at the pointer summons the ring inside the configured region;
// it stays open until selection, outside click, Escape, or Back from a nested
// level. Keyboard users summon it with Shift+F10 / the ContextMenu key at the
// focused anchor. Wheel scrolling is never intercepted. Coarse-pointer
// devices are expected to defer to conventional app-owned navigation.

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from "react";
import {
  clampToViewport,
  findItem,
  itemAngle,
  resolveNavigation,
  ringStep,
  shouldSummonRing,
  stepDegrees,
  type SystemRingItem,
} from "./system-ring.js";

const RING_DIAMETER = 300; // px; items orbit the center at half this radius
const BACK = "__back__";

export interface SystemRingProps {
  /** The element whose right-clicks summon the ring; defaults to the document. */
  regionRef?: RefObject<HTMLElement | null>;
  /** Navigation tree. Groups open a nested level; leaves report selection. */
  items: ReadonlyArray<SystemRingItem>;
  /** Leaf selection callback. Groups never fire it. */
  onSelect?: (id: string, item: SystemRingItem) => void;
  /** Optional controlled open state. */
  open?: boolean;
  /** Called on every close (selection, outside click, Escape). */
  onClose?: () => void;
  /** Accessible name for the ring; the visual product name stays free. */
  label?: string;
}

interface OpenState {
  path: string[];
  x: number;
  y: number;
  focusIndex: number;
}

const ICON_GLYPH: Record<string, string> = {
  home: "▤",
  search: "◎",
  folder: "▣",
  briefcase: "◫",
  "book-open": "▨",
  compass: "✦",
  bookmark: "◈",
  clock: "◷",
  arrow: "◇",
};

function LevelIcon({ name }: { name?: string }) {
  if (!name) return null;
  return (
    <span aria-hidden className="ring-item-icon">
      {ICON_GLYPH[name] ?? "◇"}
    </span>
  );
}

export function SystemRing({
  regionRef,
  items,
  onSelect,
  open: openProp,
  onClose,
  label = "System Ring",
}: SystemRingProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = openProp ?? uncontrolledOpen;
  const [state, setState] = useState<OpenState | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const close = useCallback(
    (restoreFocus: boolean) => {
      if (openProp === undefined) setUncontrolledOpen(false);
      onClose?.();
      setState(null);
      if (restoreFocus) {
        const anchor = regionRef?.current;
        if (anchor) anchor.focus({ preventScroll: true });
      }
    },
    [openProp, onClose, regionRef]
  );

  const summon = useCallback((x: number, y: number) => {
    setState({ path: [], x, y, focusIndex: 0 });
    setUncontrolledOpen(true);
  }, []);

  // Controlled opening: a consumer may flip `open` without any pointer or
  // keyboard event (a visible app-owned trigger button, a menu bar item).
  // The ring then anchors to the viewport center; the consumer owns where its
  // trigger lives. Closing clears the transient state either way.
  useEffect(() => {
    if (openProp === undefined) return;
    if (openProp) {
      setState((prev) =>
        prev ?? {
          path: [],
          x: window.innerWidth / 2,
          y: window.innerHeight / 2,
          focusIndex: 0,
        }
      );
    } else {
      setState(null);
    }
  }, [openProp]);

  // Pointer summon inside the configured region. Native behavior survives for
  // editable targets, text selections, and Shift+right-click: those events
  // never reach the preventDefault branch. Coarse-pointer environments defer
  // entirely: mobile navigation belongs to the app, not to a radial gesture.
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const region: HTMLElement | Document = regionRef?.current ?? document;
    const onContextMenu = (event: Event) => {
      const mouse = event as MouseEvent;
      if (mouse.button !== 2) return;
      // Field-by-field mapping: spreading a DOM event copies nothing (its
      // accessors live on the prototype). The live selection matters —
      // right-clicking selected text is a native copy/search affordance.
      if (
        !shouldSummonRing({
          button: mouse.button,
          shiftKey: mouse.shiftKey,
          target: mouse.target,
          selection: window.getSelection() ?? undefined,
        })
      ) {
        return;
      }
      mouse.preventDefault();
      summon(mouse.clientX, mouse.clientY);
    };
    region.addEventListener("contextmenu", onContextMenu);
    return () => region.removeEventListener("contextmenu", onContextMenu);
  }, [regionRef, summon]);

  // Keyboard summon: Shift+F10 or the ContextMenu key, anchored to the
  // focused element when it lives inside the region.
  useEffect(() => {
    const region: HTMLElement | Document = regionRef?.current ?? document;
    const onKeyDown = (event: Event) => {
      const key = event as KeyboardEvent;
      const summonKey =
        (key.key === "F10" && key.shiftKey) || key.key === "ContextMenu";
      if (!summonKey) return;
      const target = key.target as HTMLElement | null;
      // Scoping mirrors the pointer: the whole document by default, or the
      // configured region's subtree when one is provided.
      if (region !== document && !(target && region.contains(target))) return;
      const rect = target instanceof HTMLElement ? target.getBoundingClientRect() : null;
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
      key.preventDefault();
      summon(x, y);
    };
    region.addEventListener("keydown", onKeyDown);
    return () => region.removeEventListener("keydown", onKeyDown);
  }, [regionRef, summon]);

  // Dismissal on outside pointerdown, registered only while open.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        close(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, close]);

  // Viewport-resize guard: re-clamp so no control ever sits off-screen.
  useLayoutEffect(() => {
    if (!open || !state) return;
    const onResize = () => {
      setState((prev) =>
        prev
          ? {
              ...prev,
              ...clampToViewport(prev, RING_DIAMETER, {
                width: window.innerWidth,
                height: window.innerHeight,
              }),
            }
          : prev
      );
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open, state]);

  const level = (() => {
    let current: ReadonlyArray<SystemRingItem> = items;
    for (const id of state?.path ?? []) {
      const found = current.find((item) => item.id === id);
      if (!found?.children) break;
      current = found.children;
    }
    return current;
  })();

  const enabled = level.filter((item) => !item.disabled);
  const isNested = (state?.path.length ?? 0) > 0;

  // Focus management: pull focus into the ring when opened, and keep it on
  // the highlighted item as the user rotates through the ring.
  useLayoutEffect(() => {
    if (!open || !state) return;
    const first = itemRefs.current[state.focusIndex];
    if (first && document.activeElement !== first) first.focus({ preventScroll: true });
  }, [open, state]);

  const choose = useCallback(
    (id: string) => {
      if (!state) return;
      const next = resolveNavigation(items, state.path, { type: "select", id });
      if (!next) return;
      if (next.select !== undefined) {
        const item = findItem(items, next.select);
        onSelect?.(next.select, item ?? { id: next.select, label: next.select });
        close(true);
      } else {
        setState({ ...state, path: next.path, focusIndex: 0 });
      }
    },
    [items, onSelect, close, state]
  );

  const goBack = useCallback(() => {
    if (!state) return;
    const next = resolveNavigation(items, state.path, { type: "back" });
    if (!next) return;
    setState({ ...state, path: next.path, focusIndex: 0 });
  }, [items, state]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const total = enabled.length;
    if (event.key === "Escape") {
      event.stopPropagation();
      close(true);
    } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      setState((prev) => (prev ? { ...prev, focusIndex: ringStep(prev.focusIndex, total, 1) } : prev));
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      setState((prev) => (prev ? { ...prev, focusIndex: ringStep(prev.focusIndex, total, -1) } : prev));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const target = enabled[state?.focusIndex ?? 0];
      if (target) choose(target.id);
    } else if (event.key === "Tab") {
      // The ring is a transient layer: Tab cycles inside it, never escapes
      // into the page behind it.
      event.preventDefault();
      setState((prev) =>
        prev ? { ...prev, focusIndex: ringStep(prev.focusIndex, total, event.shiftKey ? -1 : 1) } : prev
      );
    }
  };

  if (!open || !state) return null;

  const placement = clampToViewport(state, RING_DIAMETER, {
    width: window.innerWidth,
    height: window.innerHeight,
  });

  const step = stepDegrees(enabled.length);

  return (
    <div
      ref={rootRef}
      role="menu"
      aria-label={label}
      className="system-ring"
      data-open
      data-nested={isNested || undefined}
      style={
        { left: placement.x, top: placement.y, "--ring-diameter": `${RING_DIAMETER}px` } as React.CSSProperties
      }
      onKeyDown={onKeyDown}
    >
      {isNested && (
        <button
          key={BACK}
          ref={(el) => {
            itemRefs.current[0] = el;
          }}
          type="button"
          role="menuitem"
          data-focused={state.focusIndex === 0 || undefined}
          className="ring-item ring-item-back"
          onClick={goBack}
        >
          <span aria-hidden className="ring-item-icon">
            ◁
          </span>
          <span className="ring-item-label">Back</span>
        </button>
      )}
      {level.map((item) => {
        const angle = itemAngle(level.indexOf(item), level.length);
        const enabledIndex = enabled.indexOf(item);
        // Disabled items take no slot in the focus cycle; Back owns slot 0
        // when nested, enabled items follow.
        const focusIndex = item.disabled ? -1 : enabledIndex + (isNested ? 1 : 0);
        const focused = focusIndex === state.focusIndex;
        return (
          <button
            key={item.id}
            ref={(el) => {
              if (focusIndex >= 0) itemRefs.current[focusIndex] = el;
            }}
            type="button"
            role="menuitem"
            aria-haspopup={item.children ? "menu" : undefined}
            aria-expanded={item.children ? focused || undefined : undefined}
            tabIndex={-1}
            disabled={item.disabled}
            data-focused={focused || undefined}
            onClick={() => choose(item.id)}
            style={{ "--ring-angle": `${angle}deg`, "--ring-step": `${step}deg` } as React.CSSProperties}
            className="ring-item"
          >
            <LevelIcon name={item.icon} />
            <span className="ring-item-label">{item.label}</span>
          </button>
        );
      })}
      <span className="ring-orbit" aria-hidden />
      <span className="ring-center" aria-hidden />
    </div>
  );
}

export type { SystemRingItem };
