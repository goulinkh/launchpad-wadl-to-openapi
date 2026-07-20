import { describe, expect, it } from "vitest";
import inferResponseSchema from "../inferResponseSchema.ts";

describe("inferResponseSchema", () => {
  it("infers a nullable URI string from a string URL return doc", () => {
    expect(
      inferResponseSchema("the .changes file URL for this source (a string)."),
    ).toEqual({ type: "string", format: "uri", nullable: true });
  });

  it("infers a nullable string without URI prose", () => {
    expect(inferResponseSchema("The result is a string value.")).toEqual({
      type: "string",
      nullable: true,
    });
  });

  it("infers a nullable boolean from True-if prose", () => {
    expect(inferResponseSchema("True if the person was added, False otherwise.")).toEqual(
      { type: "boolean", nullable: true },
    );
  });

  it("does not infer heterogeneous or undocumented return shapes", () => {
    expect(inferResponseSchema("A dictionary mapping URLs to branches.")).toBeUndefined();
    expect(inferResponseSchema("A tuple containing a boolean and a status.")).toBeUndefined();
    expect(inferResponseSchema("None")).toBeUndefined();
    expect(inferResponseSchema(undefined)).toBeUndefined();
    expect(inferResponseSchema("   ")).toBeUndefined();
  });
});
