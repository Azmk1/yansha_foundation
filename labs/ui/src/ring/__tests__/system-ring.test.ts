import { describe, expect, it } from "vitest";
import {
  clampToViewport,
  findItem,
  itemAngle,
  resolveNavigation,
  ringStep,
  shouldSummonRing,
  stepDegrees,
  type SystemRingItem,
} from "../system-ring.js";

describe("clampToViewport", () => {
  const viewport = { width: 1000, height: 800 };
  const d = 300;

  it("keeps a centered position unchanged", () => {
    const result = clampToViewport({ x: 500, y: 400 }, d, viewport);
    expect(result).toEqual({ x: 500, y: 400, clamped: false });
  });

  it("clamps near the left edge without reordering items", () => {
    const result = clampToViewport({ x: 10, y: 400 }, d, viewport);
    expect(result.x).toBe(150);
    expect(result.y).toBe(400);
    expect(result.clamped).toBe(true);
  });

  it("clamps near the bottom edge", () => {
    const result = clampToViewport({ x: 500, y: 790 }, d, viewport);
    expect(result.y).toBe(650);
    expect(result.clamped).toBe(true);
  });

  it("handles a tiny viewport where the ring is larger than the screen", () => {
    const result = clampToViewport({ x: 0, y: 0 }, 300, { width: 200, height: 200 });
    expect(Number.isFinite(result.x)).toBe(true);
    expect(Number.isFinite(result.y)).toBe(true);
  });
});

describe("itemAngle / stepDegrees / ringStep", () => {
  it("places the first item at the top", () => {
    expect(itemAngle(0, 4)).toBe(0);
  });

  it("spaces items evenly", () => {
    expect(itemAngle(1, 4)).toBe(90);
    expect(itemAngle(2, 4)).toBe(180);
    expect(itemAngle(3, 4)).toBe(270);
  });

  it("gives a single item a full-circle step", () => {
    expect(stepDegrees(1)).toBe(360);
  });

  it("steps evenly across items", () => {
    expect(stepDegrees(5)).toBe(72);
  });

  it("wraps forward and backward through the ring", () => {
    expect(ringStep(3, 4, 1)).toBe(0);
    expect(ringStep(0, 4, -1)).toBe(3);
  });
});

describe("shouldSummonRing", () => {
  const base = {
    button: 2,
    target: {
      isContentEditable: false,
      closest: (selector: string) => (selector === "input, textarea, select" ? null : null),
      getSelectionStart: () => null,
    },
    selection: { isCollapsed: true },
  };

  it("summons on plain right-click", () => {
    expect(shouldSummonRing(base)).toBe(true);
  });

  it("defers to Shift+right-click (native menu escape hatch)", () => {
    expect(shouldSummonRing({ ...base, shiftKey: true })).toBe(false);
  });

  it("defers on editable targets", () => {
    expect(
      shouldSummonRing({ ...base, target: { ...base.target, isContentEditable: true } })
    ).toBe(false);
  });

  it("defers inside form fields", () => {
    expect(
      shouldSummonRing({
        ...base,
        target: {
          ...base.target,
          closest: (selector: string) =>
            selector === "input, textarea, select" ? {} : null,
        },
      })
    ).toBe(false);
  });

  it("defers when a text selection is active", () => {
    expect(shouldSummonRing({ ...base, selection: { isCollapsed: false } })).toBe(false);
  });
});

const TREE: Array<SystemRingItem> = [
  { id: "home", label: "Home" },
  {
    id: "library",
    label: "Library",
    children: [
      { id: "browse", label: "Browse" },
      { id: "recent", label: "Recent" },
    ],
  },
  { id: "learn", label: "Learn", disabled: true },
];

describe("findItem", () => {
  it("finds nested items", () => {
    expect(findItem(TREE, "recent")?.label).toBe("Recent");
  });

  it("returns undefined for unknown ids", () => {
    expect(findItem(TREE, "nope")).toBeUndefined();
  });
});

describe("resolveNavigation", () => {
  it("selects a leaf and keeps the path", () => {
    const next = resolveNavigation(TREE, [], { type: "select", id: "home" });
    expect(next).toEqual({ path: [], select: "home" });
  });

  it("descends into a group", () => {
    const next = resolveNavigation(TREE, [], { type: "select", id: "library" });
    expect(next).toEqual({ path: ["library"] });
  });

  it("selects a leaf inside a nested level", () => {
    const next = resolveNavigation(TREE, ["library"], { type: "select", id: "browse" });
    expect(next).toEqual({ path: ["library"], select: "browse" });
  });

  it("ignores disabled items", () => {
    expect(resolveNavigation(TREE, [], { type: "select", id: "learn" })).toBeNull();
  });

  it("ascends on back from a nested level", () => {
    const next = resolveNavigation(TREE, ["library"], { type: "back" });
    expect(next).toEqual({ path: [] });
  });

  it("does nothing on back at root", () => {
    expect(resolveNavigation(TREE, [], { type: "back" })).toBeNull();
  });
});
