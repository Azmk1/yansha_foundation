import { describe, it, expect } from "vitest";
import { mulberry32 } from "../rng";

function sequence(seed: number, n = 5): number[] {
  const next = mulberry32(seed);
  return Array.from({ length: n }, () => next());
}

describe("mulberry32", () => {
  it("is deterministic for a fixed seed", () => {
    expect(sequence(42)).toEqual(sequence(42));
  });

  it("produces different sequences for different seeds", () => {
    expect(sequence(1)).not.toEqual(sequence(2));
  });

  it("emits values in [0, 1)", () => {
    for (const value of sequence(7, 100)) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it("locks the known first draw for seed 0", () => {
    expect(sequence(0, 1)[0]).toBeCloseTo(0.26642920868471265, 10);
  });
});