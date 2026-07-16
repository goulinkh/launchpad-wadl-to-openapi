import { describe, it, expect } from "vitest";
import firstChild from "../firstChild.ts";

describe("firstChild", () => {
  it("returns undefined for undefined or null", () => {
    expect(firstChild(undefined)).toBeUndefined();
    expect(firstChild(null)).toBeUndefined();
  });

  it("returns a single value unchanged", () => {
    const value = { "@_id": "x" };
    expect(firstChild(value)).toBe(value);
  });

  it("returns the first element of an array", () => {
    expect(firstChild([{ a: 1 }, { b: 2 }])).toEqual({ a: 1 });
  });

  it("returns undefined for an empty array", () => {
    expect(firstChild([])).toBeUndefined();
  });
});
