// System Ring — persistent radial navigation, opened by right-click at the
// pointer position inside a configured region.
//
// Contract:
// - right-click opens the ring at the pointer; no hold, no timeout, no gestures
// - Shift+right-click, editable targets, and active text selections keep the
//   native context menu
// - the ring stays open until selection / outside click / Escape / Back
// - selection reports data; routing stays the consumer's business
// - wheel events are never intercepted; scrolling keeps working

export interface SystemRingItem {
  id: string;
  label: string;
  icon?: string; // consumer-resolved glyph; the package maps nothing by default
  disabled?: boolean;
  children?: SystemRingItem[];
}

export interface RingPosition {
  x: number;
  y: number;
}

export interface Placement {
  x: number;
  y: number;
  clamped: boolean;
}

/**
 * Clamp a ring position so the circular menu stays inside the viewport.
 * Items keep their logical order; only the container moves.
 */
export function clampToViewport(
  at: RingPosition,
  diameter: number,
  viewport: { width: number; height: number }
): Placement {
  const r = diameter / 2;
  const x = Math.min(Math.max(at.x, r), Math.max(viewport.width - r, r));
  const y = Math.min(Math.max(at.y, r), Math.max(viewport.height - r, r));
  return { x, y, clamped: x !== at.x || y !== at.y };
}

/** Angle (degrees, 0 = up) of ring item `index` among `total` items. */
export function itemAngle(index: number, total: number): number {
  if (total <= 0) return 0;
  return (360 / total) * index;
}

/** Distance in degrees to walk when stepping from one ring item to the next. */
export function stepDegrees(total: number): number {
  if (total <= 1) return 360;
  return 360 / total;
}

/** Next index when moving `delta` steps through a ring of `total` items. */
export function ringStep(index: number, total: number, delta: number): number {
  if (total === 0) return 0;
  return (index + delta + total) % total;
}

/**
 * Whether a right-click should summon the System Ring. The native context
 * menu survives wherever it carries real value: editable fields, active text
 * selections, and an explicit Shift modifier escape hatch. Accepts native
 * DOM events and test doubles alike via structural narrowing.
 */
export function shouldSummonRing(event: {
  shiftKey?: boolean;
  button?: number;
  target: unknown;
  selection?: { isCollapsed?: boolean } | null;
}): boolean {
  if (event.shiftKey) return false;
  const target = event.target;
  if (!target || typeof target !== "object") return false;
  const el = target as {
    isContentEditable?: boolean;
    closest?: (selector: string) => unknown;
    getSelectionStart?: () => number | null;
  };
  if (el.isContentEditable) return false;
  if (typeof el.closest === "function" && el.closest("input, textarea, select")) {
    return false;
  }
  if (typeof el.getSelectionStart === "function" && el.getSelectionStart() !== null) {
    return false;
  }
  if (event.selection && event.selection.isCollapsed === false) return false;
  return true;
}

/** Find the child of `item` with `id`, searching nested levels. */
export function findItem(items: readonly SystemRingItem[], id: string): SystemRingItem | undefined {
  for (const item of items) {
    if (item.id === id) return item;
    if (item.children) {
      const nested = findItem(item.children, id);
      if (nested) return nested;
    }
  }
  return undefined;
}

/**
 * Resolve navigation: selecting a leaf fires `onSelect`; selecting a group
 * descends. `BACK` ascends. Returns the next state or null (nothing to do).
 */
export function resolveNavigation(
  items: readonly SystemRingItem[],
  path: readonly string[],
  action: { type: "select"; id: string } | { type: "back" }
): { path: string[]; select?: string } | null {
  const current = path.reduce<SystemRingItem | undefined>(
    (level, id) => findItem(level?.children ?? items, id),
    undefined
  );
  const level = current?.children ?? items;

  if (action.type === "back") {
    if (path.length === 0) return null;
    return { path: [...path].slice(0, -1) };
  }

  const target = level.find((item) => item.id === action.id);
  if (!target || target.disabled) return null;
  if (target.children && target.children.length > 0) {
    return { path: [...path, action.id] };
  }
  return { path: [...path], select: action.id };
}
