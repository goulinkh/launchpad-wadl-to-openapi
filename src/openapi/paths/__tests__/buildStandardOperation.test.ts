import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import type { WadlNode } from "#wadl";
import buildContext from "../../document/buildContext.ts";
import type { OpenApiSchema } from "../../types.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";
import buildStandardOperation from "../buildStandardOperation.ts";

const app = parseWadl(sampleWadl).unwrap();
const context = buildContext(app);

function method(resourceTypeId: string, id: string): WadlNode {
  const rt = (app.resource_type as WadlNode[]).find(
    (r: WadlNode) => r["@_id"] === resourceTypeId,
  ) as WadlNode;
  return (rt.method as WadlNode[]).find(
    (m) => m["@_id"] === id,
  ) as WadlNode;
}

const branchPathParam: OpenApiSchema = {
  name: "branch",
  in: "path",
  required: true,
  description: "URL path segment identifying the branch resource.",
  schema: { type: "string" },
};

/** The subset of an operation object these tests read. */
interface OperationView {
  tags?: string[];
  operationId?: string;
  summary?: string;
  description?: string;
  parameters?: OpenApiSchema[];
  requestBody?: {
    required?: boolean;
    content: Record<string, { schema: OpenApiSchema }>;
  };
  responses: Record<
    string,
    { description?: string; content?: Record<string, { schema: OpenApiSchema }> }
  >;
}

// buildStandardOperation returns the loose Record-based OpenApiOperation; view
// it through the fixed shape the assertions below navigate.
const build = (
  args: Parameters<typeof buildStandardOperation>[0],
): OperationView => buildStandardOperation(args) as unknown as OperationView;

describe("buildStandardOperation", () => {
  it("builds a GET with a short title, doc description, and response ref", () => {
    const op = build({
      method: method("branch", "branch-get"),
      httpMethod: "get",
      resourceTypeId: "branch",
      resourceTypeDoc: "A branch.",
      pathParam: branchPathParam,
      schemas: context.schemas,
    });
    expect(op.tags).toEqual(["branch"]);
    expect(op.summary).toBe("Get branch");
    expect(op.description).toBe("A branch.");
    expect(op.operationId).toBe("branch-get");
    expect(op.parameters?.[0]).toBe(branchPathParam);
    expect(op.requestBody).toBeUndefined();
    expect(op.responses["200"]?.content?.["application/json"]?.schema).toEqual({
      $ref: "#/components/schemas/branch-full",
    });
  });

  it("titles a collection GET (page response) as a List", () => {
    const op = build({
      method: method("people", "people-get"),
      httpMethod: "get",
      resourceTypeId: "people",
      resourceTypeDoc: undefined,
      pathParam: undefined,
      schemas: context.schemas,
    });
    expect(op.summary).toBe("List people");
  });

  it("builds a PUT with an application/json request body and body-less response", () => {
    const op = build({
      method: method("person", "person-put"),
      httpMethod: "put",
      resourceTypeId: "person",
      resourceTypeDoc: undefined,
      pathParam: undefined,
      schemas: context.schemas,
    });
    expect(op.requestBody).toEqual({
      required: true,
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/person-full" },
        },
      },
    });
    expect(op.responses["200"]).toEqual({ description: "Successful response" });
  });

  it("builds a PATCH with the diff schema request body", () => {
    const op = build({
      method: method("branch", "branch-patch"),
      httpMethod: "patch",
      resourceTypeId: "branch",
      resourceTypeDoc: undefined,
      pathParam: branchPathParam,
      schemas: context.schemas,
    });
    expect(
      op.requestBody?.content["application/json"]?.schema,
    ).toEqual({ $ref: "#/components/schemas/branch-diff" });
  });

  it("reports a body-less deletion for DELETE", () => {
    const op = build({
      method: method("branch", "branch-delete"),
      httpMethod: "delete",
      resourceTypeId: "branch",
      resourceTypeDoc: undefined,
      pathParam: branchPathParam,
      schemas: context.schemas,
    });
    expect(op.responses["200"]).toEqual({ description: "Resource deleted." });
    expect(op.requestBody).toBeUndefined();
  });

  describe("edge cases", () => {
    it("always sets a title and omits description when there is no doc", () => {
      const op = build({
        method: method("person", "person-get"),
        httpMethod: "get",
        resourceTypeId: "person",
        resourceTypeDoc: undefined,
        pathParam: undefined,
        schemas: context.schemas,
      });
      expect(op.summary).toBe("Get person");
      expect(op.description).toBeUndefined();
      expect(op.parameters).toBeUndefined();
    });

    it("keeps a short title and puts the full doc in the description", () => {
      const op = build({
        method: method("person", "person-get"),
        httpMethod: "get",
        resourceTypeId: "person",
        resourceTypeDoc: "y".repeat(200),
        pathParam: undefined,
        schemas: context.schemas,
      });
      expect(op.summary).toBe("Get person");
      expect(op.description?.length).toBe(200);
    });

    it("omits operationId and request body when absent or unresolvable", () => {
      const op = build({
        method: {
          request: { representation: { "@_href": "#unknown" } },
          "@_name": "PUT",
        } as unknown as WadlNode,
        httpMethod: "put",
        resourceTypeId: "r",
        resourceTypeDoc: undefined,
        pathParam: undefined,
        schemas: context.schemas,
      });
      expect(op.operationId).toBeUndefined();
      expect(op.requestBody).toBeUndefined();
    });
  });
});
