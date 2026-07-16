import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import type { WadlNode } from "#wadl";
import buildContext from "../../document/buildContext.ts";
import type { OpenApiSchema } from "../../types.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";
import buildMergedGet from "../buildMergedGet.ts";

const app = parseWadl(sampleWadl).unwrap();
const context = buildContext(app);

function method(resourceTypeId: string, id: string): WadlNode {
  const rt = (app.resource_type as WadlNode[]).find(
    (r: WadlNode) => r["@_id"] === resourceTypeId,
  ) as WadlNode;
  return (rt.method as WadlNode[]).find((m) => m["@_id"] === id) as WadlNode;
}

const branchPathParam: OpenApiSchema = {
  name: "branch",
  in: "path",
  required: true,
  schema: { type: "string" },
};

// buildMergedGet returns the loose Record-based operation; navigate it loosely.
const build = (args: Parameters<typeof buildMergedGet>[0]): Record<string, any> =>
  buildMergedGet(args) as Record<string, any>;

describe("buildMergedGet", () => {
  it("builds a standard-only GET with no ws.op and the standard response ref", () => {
    const op = build({
      resourceTypeId: "person",
      standardGet: method("person", "person-get"),
      namedMethods: [],
      pathParam: branchPathParam,
      resourceTypeDoc: "A person.",
      schemas: context.schemas,
    });
    expect(op.tags).toEqual(["person"]);
    expect(op.summary).toBe("A person.");
    expect(op.operationId).toBe("person-get");
    expect(op.parameters).toEqual([branchPathParam]);
    expect(op.parameters.some((p: OpenApiSchema) => p.name === "ws.op")).toBe(
      false,
    );
    expect(op.description).toBe("Response contains the default representation.");
    expect(op.responses["200"].content["application/json"].schema).toEqual({
      $ref: "#/components/schemas/person-full",
    });
  });

  it("builds a named-only GET with a required ws.op enum and example", () => {
    const op = build({
      resourceTypeId: "people",
      standardGet: undefined,
      namedMethods: [method("people", "people-getByName")],
      pathParam: undefined,
      resourceTypeDoc: undefined,
      schemas: context.schemas,
    });
    expect(op.operationId).toBe("people-get");
    const wsOp = op.parameters.find((p: OpenApiSchema) => p.name === "ws.op");
    expect(wsOp).toMatchObject({
      in: "query",
      required: true,
      example: "getByName",
      schema: { type: "string", enum: ["getByName"] },
    });
    const nameParam = op.parameters.find(
      (p: OpenApiSchema) => p.name === "name",
    );
    expect(nameParam).toMatchObject({
      in: "query",
      required: false,
      description: "The person name.",
      schema: { type: "string" },
      example: "ubuntu",
    });
    expect(op.description).toContain("Named GET operations");
    expect(op.description).toContain("`ws.op=getByName`");
    expect(op.responses["200"].content["application/json"].schema).toEqual({
      $ref: "#/components/schemas/person-full",
    });
  });

  it("makes ws.op optional with no example when a standard GET exists", () => {
    const op = build({
      resourceTypeId: "people",
      standardGet: method("people", "people-get"),
      namedMethods: [method("people", "people-getByName")],
      pathParam: undefined,
      resourceTypeDoc: undefined,
      schemas: context.schemas,
    });
    const wsOp = op.parameters.find((p: OpenApiSchema) => p.name === "ws.op");
    expect(wsOp.required).toBe(false);
    expect(wsOp.example).toBeUndefined();
    // response ref comes from the standard GET (person-page), not the named one.
    expect(op.responses["200"].content["application/json"].schema).toEqual({
      $ref: "#/components/schemas/person-page",
    });
  });

  it("dedupes union params shared across named operations", () => {
    const op = build({
      resourceTypeId: "people",
      standardGet: undefined,
      namedMethods: [
        method("people", "people-getByName"),
        method("people", "people-getByName"),
      ],
      pathParam: undefined,
      resourceTypeDoc: undefined,
      schemas: context.schemas,
    });
    const names = op.parameters.filter(
      (p: OpenApiSchema) => p.name === "name",
    );
    expect(names).toHaveLength(1);
  });

  it("falls back to a body-less response when no ref resolves", () => {
    const op = build({
      resourceTypeId: "person",
      standardGet: undefined,
      namedMethods: [method("person", "person-getMembers")],
      pathParam: undefined,
      resourceTypeDoc: undefined,
      schemas: context.schemas,
    });
    const wsOp = op.parameters.find((p: OpenApiSchema) => p.name === "ws.op");
    expect(wsOp).toMatchObject({ required: true, example: "getMembers" });
    expect(op.responses["200"]).toEqual({ description: "Successful response" });
  });

  it("uses the standard GET's own doc as the description when present", () => {
    const inlineStandard = {
      "@_id": "x-get",
      "@_name": "GET",
      doc: "Standard read doc.",
    } as unknown as WadlNode;
    const op = build({
      resourceTypeId: "x",
      standardGet: inlineStandard,
      namedMethods: [],
      pathParam: undefined,
      resourceTypeDoc: undefined,
      schemas: context.schemas,
    });
    expect(op.summary).toBeUndefined();
    expect(op.description).toBe("Standard read doc.");
  });

  it("handles an empty operation set", () => {
    const op = build({
      resourceTypeId: "x",
      standardGet: undefined,
      namedMethods: [],
      pathParam: undefined,
      resourceTypeDoc: undefined,
      schemas: context.schemas,
    });
    expect(op.operationId).toBe("x-get");
    expect(op.parameters).toBeUndefined();
    expect(op.description).toBeUndefined();
    expect(op.responses["200"]).toEqual({ description: "Successful response" });
  });

  it("tolerates a named op with no fixed ws.op and no doc", () => {
    const inlineNamed = {
      "@_id": "x-op",
      "@_name": "GET",
      request: { param: [{ "@_name": "ws.op", "@_style": "query" }] },
    } as unknown as WadlNode;
    const op = build({
      resourceTypeId: "x",
      standardGet: undefined,
      namedMethods: [inlineNamed],
      pathParam: undefined,
      resourceTypeDoc: undefined,
      schemas: context.schemas,
    });
    const wsOp = op.parameters.find((p: OpenApiSchema) => p.name === "ws.op");
    expect(wsOp.schema.enum).toEqual([""]);
    expect(op.description).toContain("`ws.op=`()");
  });
});
