import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import buildSchemas from "../buildSchemas.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";

describe("buildSchemas", () => {
  it("includes only application/json representations, keyed by id", () => {
    const representations = {
      "person-full": {
        "@_mediaType": "application/json",
        param: {
          "@_name": "name",
          "@_path": "$['name']",
          "@_required": "true",
        },
      },
      "person-xhtml": { "@_mediaType": "application/xhtml+xml" },
    };
    const schemas = buildSchemas(representations);
    expect(Object.keys(schemas)).toEqual(["person-full"]);
    expect(schemas["person-full"]).toEqual({
      type: "object",
      properties: { name: { type: "string" } },
      required: ["name"],
    });
  });

  it("returns an empty map when no representation is JSON", () => {
    expect(buildSchemas({ x: { "@_mediaType": "text/html" } })).toEqual({});
  });

  it("builds schemas from real parsed WADL representations", () => {
    const app = parseWadl(sampleWadl).unwrap();
    const representations: Record<string, Record<string, unknown>> = {};
    for (const rep of app.representation as Record<string, unknown>[]) {
      representations[rep["@_id"] as string] = rep;
    }
    const schemas = buildSchemas(representations);
    expect(Object.keys(schemas).sort()).toEqual([
      "branch-diff",
      "branch-full",
      "person-diff",
      "person-full",
      "person-page",
      "service-root-json",
    ]);
    expect(schemas["person-full"]!.required).toEqual([
      "name",
      "subscription_policy",
    ]);
    expect(
      (schemas["person-full"]!.properties as Record<string, unknown>).self_link,
    ).toEqual({
      type: "string",
      format: "uri",
      "x-lp-resource-type": "person",
      description: "The canonical link to this resource.",
    });
    expect(
      (schemas["person-page"]!.properties as Record<string, unknown>).entries,
    ).toEqual({
      type: "array",
      items: { $ref: "#/components/schemas/person-full" },
    });
  });
});
