import { describe, expect, it } from "vitest";
import { parseWadl, type WadlNode } from "#wadl";
import buildContext from "../../document/buildContext.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";
import type { OpenApiSchema } from "../../types.ts";
import buildNamedOperation from "../buildNamedOperation.ts";

const context = buildContext(parseWadl(sampleWadl).unwrap());
const schemas = context.schemas;

function method(resourceTypeId: string, methodId: string): WadlNode {
  const rt = context.resourceTypes[resourceTypeId] as WadlNode;
  const methods = rt.method as WadlNode[];
  const found = methods.find((m) => (m as Record<string, unknown>)["@_id"] === methodId);
  if (found === undefined) {
    throw new Error(`method ${methodId} not found`);
  }
  return found;
}

function paramNames(op: Record<string, any>): string[] {
  return (op.parameters ?? []).map((p: Record<string, unknown>) => p.name);
}

describe("buildNamedOperation", () => {
  it("builds a GET named op with query params, no ws.op, and its own response", () => {
    const op = buildNamedOperation({
      method: method("people", "people-getByName"),
      wsOp: "getByName",
      resourceTypeId: "people",
      pathParams: [],
      schemas,
    }) as Record<string, any>;
    expect(op.operationId).toBe("people-getByName");
    expect(op.summary).toBe("Get by name");
    expect(paramNames(op)).toEqual(["name"]);
    expect(paramNames(op)).not.toContain("ws.op");
    expect(op.parameters[0].example).toBeDefined();
    expect(op.responses["200"].content["application/json"].schema).toEqual({
      $ref: "#/components/schemas/person-full",
    });
  });

  it("infers a documented URL-string response without a WADL response", () => {
    const returnDoc = "the .changes file URL for this source (a string).";
    const op = buildNamedOperation({
      method: { doc: { "#text": `Summary. return: ${returnDoc}` } },
      wsOp: "changesFileUrl",
      resourceTypeId: "source_package_publishing_history",
      pathParams: [],
      schemas,
    }) as Record<string, any>;
    expect(op.responses["200"]).toEqual({
      description: returnDoc,
      content: {
        "application/json": {
          schema: { type: "string", format: "uri", nullable: true },
        },
      },
    });
  });

  it("builds a documented collection-of-URLs response", () => {
    const returnDoc = "A collection of URLs for this source.";
    const op = buildNamedOperation({
      method: { doc: { "#text": `Summary. return: ${returnDoc}` } },
      wsOp: "sourceFileUrls",
      resourceTypeId: "source_package_publishing_history",
      pathParams: [],
      schemas,
    }) as Record<string, any>;
    expect(op.responses["200"]).toEqual({
      description: returnDoc,
      content: {
        "application/json": {
          schema: {
            type: "array",
            items: { type: "string", format: "uri" },
          },
        },
      },
    });
  });

  it("builds the documented source-id build-summary map response", () => {
    const returnDoc =
      "A dict consisting of the overall status summaries for the given ids that belong in the archive.";
    const op = buildNamedOperation({
      method: { doc: { "#text": `Summary. return: ${returnDoc}` } },
      wsOp: "getBuildSummariesForSourceIds",
      resourceTypeId: "archive",
      pathParams: [],
      schemas,
    }) as Record<string, any>;
    expect(op.responses["200"]).toEqual({
      description: returnDoc,
      content: {
        "application/json": {
          schema: {
            type: "object",
            additionalProperties: { type: "object" },
          },
        },
      },
    });
  });

  it("uses permissive JSON for an unresolvable response representation", () => {
    const returnDoc = "A dictionary mapping URLs to branches.";
    const op = buildNamedOperation({
      method: {
        doc: { "#text": `Summary. return: ${returnDoc}` },
        response: { representation: { "@_href": "#nonexistent" } },
      },
      wsOp: "findBranches",
      resourceTypeId: "branches",
      pathParams: [],
      schemas,
    }) as Record<string, any>;
    expect(op.responses["200"]).toEqual({
      description: returnDoc,
      content: { "application/json": { schema: {} } },
    });
  });

  it("prepends the path param for a templated resource's named op", () => {
    const pathParam: OpenApiSchema = {
      name: "branch",
      in: "path",
      required: true,
      schema: { type: "string" },
      example: "~a/b/c",
    };
    const op = buildNamedOperation({
      method: method("branch", "branch-getByPath"),
      wsOp: "getByPath",
      resourceTypeId: "branch",
      pathParams: [pathParam],
      schemas,
    }) as Record<string, any>;
    expect(op.parameters[0].in).toBe("path");
    expect(paramNames(op)).toEqual(["branch", "path"]);
  });

  it("builds a POST named op as a form body without ws.op", () => {
    const op = buildNamedOperation({
      method: method("people", "people-newTeam"),
      wsOp: "newTeam",
      resourceTypeId: "people",
      pathParams: [],
      schemas,
    }) as Record<string, any>;
    const body = op.requestBody.content["application/x-www-form-urlencoded"].schema;
    expect(Object.keys(body.properties).sort()).toEqual([
      "display_name",
      "subscription_policy",
    ]);
    expect(Object.keys(body.properties)).not.toContain("ws.op");
    expect(body.required).toContain("display_name");
    expect(body.properties.display_name.example).toBeDefined();
    expect(op.requestBody.required).toBe(true);
  });

  it("derives the title from ws.op and synthesizes an operationId", () => {
    const bare: WadlNode = { "@_name": "GET" };
    const op = buildNamedOperation({
      method: bare,
      wsOp: "doThing",
      resourceTypeId: "gadget",
      pathParams: [],
      schemas,
    }) as Record<string, any>;
    expect(op.summary).toBe("Do thing");
    expect(op.description).toBeUndefined();
    expect(op.operationId).toBe("gadget-doThing");
    expect(op.parameters).toBeUndefined();
    expect(op.responses["200"]).toEqual({
      description: "Successful response",
      content: { "application/json": { schema: {} } },
    });
  });
});
