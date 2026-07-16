import { describe, it, expect } from "vitest";
import buildOkResponse from "../buildOkResponse.ts";

describe("buildOkResponse", () => {
  it("attaches a JSON body schema when a ref is present", () => {
    const ref = { $ref: "#/components/schemas/person-full" };
    expect(buildOkResponse(ref)).toEqual({
      description: "Successful response",
      content: { "application/json": { schema: ref } },
    });
  });

  it("omits content when no ref is given", () => {
    const response = buildOkResponse(undefined);
    expect(response).toEqual({ description: "Successful response" });
    expect(response.content).toBeUndefined();
  });

  it("respects a custom description without a ref", () => {
    expect(buildOkResponse(undefined, "Resource deleted.")).toEqual({
      description: "Resource deleted.",
    });
  });

  it("respects a custom description together with a ref", () => {
    const ref = { $ref: "#/components/schemas/branch-full" };
    expect(buildOkResponse(ref, "Custom")).toEqual({
      description: "Custom",
      content: { "application/json": { schema: ref } },
    });
  });
});
