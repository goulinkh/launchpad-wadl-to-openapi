import { describe, it, expect } from "vitest";
import toArray from "../toArray.ts";

describe("toArray", () => {
  it("returns an empty array for undefined or null", () => {
    expect(toArray(undefined)).toEqual([]);
    expect(toArray(null)).toEqual([]);
  });

  it("wraps a single value in an array", () => {
    const value = { "@_id": "x" };
    expect(toArray(value)).toEqual([value]);
  });

  it("returns an array unchanged", () => {
    const value = [{ a: 1 }, { b: 2 }];
    expect(toArray(value)).toBe(value);
  });
});
