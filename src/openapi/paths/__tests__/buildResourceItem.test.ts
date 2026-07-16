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

const build = (
  args: Parameters<typeof buildResourceItem>[0],
): Record<string, any> => buildResourceItem(args) as Record<string, any>;

describe("buildResourceItem", () => {
  it("builds a collection item with a merged GET and merged POST", () => {
    const item = build({
      resourceTypeId: "people",
      resourceType: resourceType("people"),
      pathParam: undefined,
      schemas: context.schemas,
    });
    expect(Object.keys(item).sort()).toEqual(["get", "post"]);
    expect(item.get.operationId).toBe("people-get");
    expect(item.post.operationId).toBe("people-post");
  });

  it("builds an entry item with get/put/patch/delete and skips invalid methods", () => {
    const item = build({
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
    const wsOp = (item.get.parameters as OpenApiSchema[]).find(
      (p) => p.name === "ws.op",
    );
    expect(wsOp?.schema).toMatchObject({ enum: ["getMembers"] });
  });

  it("threads the templated path param into every operation", () => {
    const item = build({
      resourceTypeId: "branch",
      resourceType: resourceType("branch"),
      pathParam: branchPathParam,
      schemas: context.schemas,
    });
    expect(Object.keys(item).sort()).toEqual(["delete", "get", "patch"]);
    expect((item.get.parameters as OpenApiSchema[])[0]).toBe(branchPathParam);
    expect((item.patch.parameters as OpenApiSchema[])[0]).toBe(branchPathParam);
    expect((item.delete.parameters as OpenApiSchema[])[0]).toBe(
      branchPathParam,
    );
  });
});
