import { describe, it, expect } from "vitest";
import type { OpenApiSchema } from "../../types.ts";
import buildParamExample from "../buildParamExample.ts";

describe("buildParamExample", () => {
  it("prefers a curated example keyed by parameter name", () => {
    expect(buildParamExample("name", { type: "string" })).toBe("ubuntu");
    expect(buildParamExample("email", { type: "string" })).toBe(
      "foo.bar@example.com",
    );
  });

  it("lets a curated example win over an enum", () => {
    const schema: OpenApiSchema = { type: "string", enum: ["a", "b"] };
    expect(buildParamExample("name", schema)).toBe("ubuntu");
  });

  it("falls back to the first enum value for a non-curated name", () => {
    const schema: OpenApiSchema = {
      type: "string",
      enum: ["Open", "Moderated"],
    };
    expect(buildParamExample("subscription_policy", schema)).toBe("Open");
  });

  it("uses 1 for integers", () => {
    expect(buildParamExample("total_size", { type: "integer" })).toBe(1);
  });

  it("uses true for booleans", () => {
    expect(buildParamExample("active", { type: "boolean" })).toBe(true);
  });

  it("uses an empty array for arrays", () => {
    expect(buildParamExample("entries", { type: "array" })).toEqual([]);
  });

  it("falls back to the parameter name when nothing else matches", () => {
    expect(buildParamExample("path", { type: "string" })).toBe("path");
  });

  it("treats an empty enum as absent and falls back to the name", () => {
    expect(buildParamExample("path", { type: "string", enum: [] })).toBe(
      "path",
    );
  });
});
