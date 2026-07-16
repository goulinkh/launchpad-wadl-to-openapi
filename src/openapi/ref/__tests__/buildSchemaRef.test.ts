import { describe, it, expect } from "vitest";
import buildSchemaRef from "../buildSchemaRef.ts";

describe("buildSchemaRef", () => {
  const schemas = { "person-full": { type: "object" } };

  it("builds a $ref for an id present in schemas", () => {
    expect(buildSchemaRef(schemas, "person-full")).toEqual({
      $ref: "#/components/schemas/person-full",
    });
  });

  it("returns undefined for an undefined id", () => {
    expect(buildSchemaRef(schemas, undefined)).toBeUndefined();
  });

  it("returns undefined for an id not present in schemas", () => {
    expect(buildSchemaRef(schemas, "missing")).toBeUndefined();
  });
});
