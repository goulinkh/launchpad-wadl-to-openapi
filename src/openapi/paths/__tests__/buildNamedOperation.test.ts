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
      pathParam: undefined,
      schemas,
    }) as Record<string, any>;
    expect(op.operationId).toBe("people-getByName");
    expect(op.summary.length).toBeGreaterThan(0);
    expect(paramNames(op)).toEqual(["name"]);
    expect(paramNames(op)).not.toContain("ws.op");
    expect(op.parameters[0].example).toBeDefined();
    expect(op.responses["200"].content["application/json"].schema).toEqual({
      $ref: "#/components/schemas/person-full",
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
      pathParam,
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
      pathParam: undefined,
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

  it("falls back to a synthesized summary and operationId when the method lacks them", () => {
    const bare: WadlNode = { "@_name": "GET" };
    const op = buildNamedOperation({
      method: bare,
      wsOp: "doThing",
      resourceTypeId: "gadget",
      pathParam: undefined,
      schemas,
    }) as Record<string, any>;
    expect(op.summary).toBe("doThing operation");
    expect(op.description).toBeUndefined();
    expect(op.operationId).toBe("gadget-doThing");
    expect(op.parameters).toBeUndefined();
    expect(op.responses["200"]).toEqual({ description: "Successful response" });
  });
});
