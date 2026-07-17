import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import type { OpenApiPathItem } from "../../types.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";
import buildContext from "../buildContext.ts";
import buildPaths from "../../paths/buildPaths.ts";
import buildTags from "../buildTags.ts";

describe("buildTags", () => {
  it("collects the sorted unique tags across all fixture paths", () => {
    const paths = buildPaths(buildContext(parseWadl(sampleWadl).unwrap()));
    expect(buildTags(paths)).toEqual([
      { name: "branch" },
      { name: "people" },
      { name: "person" },
      { name: "service-root" },
    ]);
  });

  it("de-duplicates and sorts tags, tolerating tag-less operations", () => {
    const paths = {
      "/a": { get: { tags: ["z", "a"] }, post: { tags: ["a"] } },
      "/b": { get: { tags: ["m"] }, delete: {} },
    } as unknown as Record<string, OpenApiPathItem>;
    expect(buildTags(paths)).toEqual([
      { name: "a" },
      { name: "m" },
      { name: "z" },
    ]);
  });

  it("returns an empty list for empty paths", () => {
    expect(buildTags({})).toEqual([]);
  });
});
