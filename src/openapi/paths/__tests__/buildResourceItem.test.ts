import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import type { WadlNode } from "#wadl";
import buildContext from "../../document/buildContext.ts";
import type { OpenApiSchema } from "../../types.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";
import buildResourceItem from "../buildResourceItem.ts";

const app = parseWadl(sampleWadl).unwrap();
const context = buildContext(app);

function resourceType(id: string): WadlNode {
  return (app.resource_type as WadlNode[]).find(
    (r: WadlNode) => r["@_id"] === id,
  ) as WadlNode;
}

const branchPathParam: OpenApiSchema = {
  name: "branch",
  in: "path",
  required: true,
  schema: { type: "string" },
};

// Operation parameters are a loose array; narrow rather than casting.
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

describe("buildResourceItem", () => {
  it("builds a collection item with a merged GET and merged POST", () => {
    const item = buildResourceItem({
      resourceTypeId: "people",
      resourceType: resourceType("people"),
      pathParam: undefined,
      schemas: context.schemas,
    });
    expect(Object.keys(item).sort()).toEqual(["get", "post"]);
    expect(rec(item.get).operationId).toBe("people-get");
    expect(rec(item.post).operationId).toBe("people-post");
  });

  it("builds an entry item with get/put/patch/delete and skips invalid methods", () => {
    const item = buildResourceItem({
      resourceTypeId: "person",
      resourceType: resourceType("person"),
      pathParam: undefined,
      schemas: context.schemas,
    });
    // person also declares a FOO method (invalid) that must be dropped.
    expect(Object.keys(item).sort()).toEqual([
      "delete",
      "get",
      "patch",
      "put",
    ]);
    expect(item.foo).toBeUndefined();
    // the named getMembers GET merges into the standard GET.
    const wsOp = list(rec(item.get).parameters).find((p) => p.name === "ws.op");
    expect(wsOp === undefined ? undefined : rec(wsOp.schema)).toMatchObject({
      enum: ["getMembers"],
    });
  });

  it("threads the templated path param into every operation", () => {
    const item = buildResourceItem({
      resourceTypeId: "branch",
      resourceType: resourceType("branch"),
      pathParam: branchPathParam,
      schemas: context.schemas,
    });
    expect(Object.keys(item).sort()).toEqual(["delete", "get", "patch"]);
    expect(list(rec(item.get).parameters)[0]).toBe(branchPathParam);
    expect(list(rec(item.patch).parameters)[0]).toBe(branchPathParam);
    expect(list(rec(item.delete).parameters)[0]).toBe(branchPathParam);
  });
});
