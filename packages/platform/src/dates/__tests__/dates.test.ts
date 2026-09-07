import { describe, it, expect } from "vitest";
import { keyToDate, shortLabel } from "../dates";

// Deterministic only under a fixed timezone; vitest.config.ts pins TZ=UTC.

describe("keyToDate", () => {
  it("round-trips a yyyy-MM-dd key", () => {
    expect(keyToDate("2026-09-07").toISOString().slice(0, 10)).toBe("2026-09-07");
  });
});

describe("shortLabel", () => {
  it("renders a stable weekday label for a known date", () => {
    expect(shortLabel("2026-09-07")).toBe("Mon");
    expect(shortLabel("2026-09-08")).toBe("Tue");
  });
});