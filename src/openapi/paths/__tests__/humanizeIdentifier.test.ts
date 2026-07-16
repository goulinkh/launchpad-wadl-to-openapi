import { describe, expect, it } from "vitest";
import humanizeIdentifier from "../humanizeIdentifier.ts";

describe("humanizeIdentifier", () => {
  it("splits camelCase into a sentence-case title", () => {
    expect(humanizeIdentifier("getByUniqueName")).toBe("Get by unique name");
    expect(humanizeIdentifier("newTeam")).toBe("New team");
  });

  it("splits snake_case and kebab-case", () => {
    expect(humanizeIdentifier("bug_task")).toBe("Bug task");
    expect(humanizeIdentifier("charm-recipe")).toBe("Charm recipe");
  });

  it("capitalizes a single lowercase word", () => {
    expect(humanizeIdentifier("find")).toBe("Find");
  });

  it("returns an empty string unchanged", () => {
    expect(humanizeIdentifier("")).toBe("");
  });
});
