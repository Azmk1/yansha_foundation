import { describe, it, expect } from "vitest";
import { safeJsonParse } from "../json";

describe("safeJsonParse", () => {
  it("parses valid JSON", () => {
    expect(safeJsonParse('{"a":1}', {})).toEqual({ a: 1 });
  });

  it("returns the fallback for empty or absent input", () => {
    const fallback = { x: 1 };
    expect(safeJsonParse("", fallback)).toBe(fallback);
    expect(safeJsonParse(null, fallback)).toBe(fallback);
    expect(safeJsonParse(undefined, fallback)).toBe(fallback);
  });

  it("returns the fallback for malformed JSON", () => {
    expect(safeJsonParse("not json", { x: 1 })).toEqual({ x: 1 });
  });

  it("parses the JSON literal null without consulting the fallback", () => {
    expect(safeJsonParse("null", { x: 1 })).toBeNull();
  });
});