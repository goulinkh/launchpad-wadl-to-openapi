import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import type { WadlNode } from "#wadl";
import buildContext from "../../document/buildContext.ts";
import type { OpenApiOperation, OpenApiSchema } from "../../types.ts";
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

// The operation is a loose Record; narrow nested reads rather than casting.
const rec = (value: unknown): Record<string, unknown> => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`expected object, got ${String(value)}`);
  }
  return value as Record<string, unknown>;
};
const list = (value: unknown): Record<string, unknown>[] => {
  if (!Array.isArray(value)) {
    throw new Error(`expected array, got ${String(value)}`);
  }
  return value.map(rec);
};
const findParam = (
  op: OpenApiOperation,
  name: string,
): Record<string, unknown> | undefined =>
  list(op.parameters).find((p) => p.name === name);
const param = (op: OpenApiOperation, name: string): Record<string, unknown> => {
  const found = findParam(op, name);
  if (found === undefined) {
    throw new Error(`param ${name} not found`);
  }
  return found;
};
const okResponse = (op: OpenApiOperation): Record<string, unknown> =>
  rec(rec(op.responses)["200"]);
const okSchema = (op: OpenApiOperation): unknown =>
  rec(rec(okResponse(op).content)["application/json"]).schema;

describe("buildMergedGet", () => {
  it("builds a standard-only GET with no ws.op and the standard response ref", () => {
    const op = buildMergedGet({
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
    expect(list(op.parameters).some((p) => p.name === "ws.op")).toBe(false);
    expect(op.description).toBe("Response contains the default representation.");
    expect(okSchema(op)).toEqual({
      $ref: "#/components/schemas/person-full",
    });
  });

  it("builds a named-only GET with a required ws.op enum and example", () => {
    const op = buildMergedGet({
      resourceTypeId: "people",
      standardGet: undefined,
      namedMethods: [method("people", "people-getByName")],
      pathParam: undefined,
      resourceTypeDoc: undefined,
      schemas: context.schemas,
    });
    expect(op.operationId).toBe("people-get");
    expect(param(op, "ws.op")).toMatchObject({
      in: "query",
      required: true,
      example: "getByName",
      schema: { type: "string", enum: ["getByName"] },
    });
    expect(param(op, "name")).toMatchObject({
      in: "query",
      required: false,
      description: "The person name.",
      schema: { type: "string" },
      example: "ubuntu",
    });
    expect(op.description).toContain("Named GET operations");
    expect(op.description).toContain("`ws.op=getByName`");
    expect(okSchema(op)).toEqual({
      $ref: "#/components/schemas/person-full",
    });
  });

  it("makes ws.op optional with no example when a standard GET exists", () => {
    const op = buildMergedGet({
      resourceTypeId: "people",
      standardGet: method("people", "people-get"),
      namedMethods: [method("people", "people-getByName")],
      pathParam: undefined,
      resourceTypeDoc: undefined,
      schemas: context.schemas,
    });
    const wsOp = param(op, "ws.op");
    expect(wsOp.required).toBe(false);
    expect(wsOp.example).toBeUndefined();
    // response ref comes from the standard GET (person-page), not the named one.
    expect(okSchema(op)).toEqual({
      $ref: "#/components/schemas/person-page",
    });
  });

  it("dedupes union params shared across named operations", () => {
    const op = buildMergedGet({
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
    expect(list(op.parameters).filter((p) => p.name === "name")).toHaveLength(1);
  });

  it("falls back to a body-less response when no ref resolves", () => {
    const op = buildMergedGet({
      resourceTypeId: "person",
      standardGet: undefined,
      namedMethods: [method("person", "person-getMembers")],
      pathParam: undefined,
      resourceTypeDoc: undefined,
      schemas: context.schemas,
    });
    expect(param(op, "ws.op")).toMatchObject({
      required: true,
      example: "getMembers",
    });
    expect(okResponse(op)).toEqual({ description: "Successful response" });
  });

  it("uses the standard GET's own doc as the description when present", () => {
    const inlineStandard = {
      "@_id": "x-get",
      "@_name": "GET",
      doc: "Standard read doc.",
    } as unknown as WadlNode;
    const op = buildMergedGet({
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
    const op = buildMergedGet({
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
    expect(okResponse(op)).toEqual({ description: "Successful response" });
  });

  it("tolerates a named op with no fixed ws.op and no doc", () => {
    const inlineNamed = {
      "@_id": "x-op",
      "@_name": "GET",
      request: { param: [{ "@_name": "ws.op", "@_style": "query" }] },
    } as unknown as WadlNode;
    const op = buildMergedGet({
      resourceTypeId: "x",
      standardGet: undefined,
      namedMethods: [inlineNamed],
      pathParam: undefined,
      resourceTypeDoc: undefined,
      schemas: context.schemas,
    });
    expect(rec(param(op, "ws.op").schema).enum).toEqual([""]);
    expect(op.description).toContain("`ws.op=`()");
  });
});
