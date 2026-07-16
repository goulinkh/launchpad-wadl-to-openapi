import { describe, it, expect } from "vitest";
import findRepresentationId from "../findRepresentationId.ts";

describe("findRepresentationId", () => {
  it("extracts the fragment from a full href", () => {
    expect(
      findRepresentationId("https://api.launchpad.net/1.0/#branch-full"),
    ).toBe("branch-full");
  });

  it("extracts the fragment from a bare fragment", () => {
    expect(findRepresentationId("#x")).toBe("x");
  });

  it("returns undefined when there is no fragment", () => {
    expect(
      findRepresentationId("https://api.launchpad.net/1.0/"),
    ).toBeUndefined();
  });

  it("returns undefined for undefined input", () => {
    expect(findRepresentationId(undefined)).toBeUndefined();
  });
});
