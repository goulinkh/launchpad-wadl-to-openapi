import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import type { WadlNode } from "#wadl";
import buildContext from "../../document/buildContext.ts";
import type { OpenApiSchema } from "../../types.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";
import buildNamedOperation from "../buildNamedOperation.ts";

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
  responses: Record<string, OpenApiSchema>;
}

// buildNamedOperation returns the loose Record-based OpenApiOperation; view it
// through the fixed shape the assertions below navigate.
const build = (
  args: Parameters<typeof buildNamedOperation>[0],
): OperationView => buildNamedOperation(args) as unknown as OperationView;

describe("buildNamedOperation", () => {
  describe("GET named operation", () => {
    const op = build({
      method: method("people", "people-getByName"),
      resourceTypeId: "people",
      wsOp: "getByName",
      pathParam: undefined,
      schemas: context.schemas,
    });

    it("tags, ids and documents the operation", () => {
      expect(op.tags).toEqual(["people"]);
      expect(op.operationId).toBe("people-getByName");
      expect(op.summary).toBe("Find a person by name.");
      expect(op.description).toBe("Find a person by name.");
    });

    it("emits ws.op as a required fixed-enum query parameter first", () => {
      expect(op.parameters?.[0]).toEqual({
        name: "ws.op",
        in: "query",
        required: true,
        description: "The name of the operation being invoked.",
        schema: { type: "string", enum: ["getByName"] },
      });
    });

    it("turns remaining request params into query parameters", () => {
      expect(op.parameters?.[1]).toEqual({
        name: "name",
        in: "query",
        required: true,
        description: "The person name.",
        schema: { type: "string" },
      });
    });

    it("resolves the response ref", () => {
      expect(op.responses["200"]).toEqual({
        description: "Successful response",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/person-full" },
          },
        },
      });
    });
  });

  describe("path parameter", () => {
    it("prepends the path param for templated resources", () => {
      const op = build({
        method: method("branch", "branch-getByPath"),
        resourceTypeId: "branch",
        wsOp: "getByPath",
        pathParam: branchPathParam,
        schemas: context.schemas,
      });
      expect(op.parameters?.[0]).toBe(branchPathParam);
      expect(op.parameters?.[1]).toMatchObject({ name: "ws.op" });
      expect(op.parameters?.[2]).toMatchObject({ name: "path", required: true });
    });
  });

  describe("POST form operation", () => {
    const op = build({
      method: method("people", "people-newTeam"),
      resourceTypeId: "people",
      wsOp: "newTeam",
      pathParam: undefined,
      schemas: context.schemas,
    });

    it("builds a form-encoded request body from non-ws.op params", () => {
      const schema = op.requestBody?.content[
        "application/x-www-form-urlencoded"
      ]?.schema as OpenApiSchema;
      expect(op.requestBody?.required).toBe(true);
      expect(schema.type).toBe("object");
      expect(Object.keys(schema.properties as object)).toEqual([
        "display_name",
        "subscription_policy",
      ]);
      expect(schema.required).toEqual(["display_name"]);
      expect(
        (schema.properties as Record<string, OpenApiSchema>).subscription_policy
          ?.enum,
      ).toEqual(["Open", "Moderated"]);
    });

    it("keeps ws.op as a query parameter, not in the body", () => {
      expect(op.parameters?.map((p) => p.name)).toEqual(["ws.op"]);
    });
  });

  describe("edge cases", () => {
    it("slices a long summary to 120 chars but keeps the full description", () => {
      const long = "x".repeat(200);
      const op = build({
        method: {
          doc: [long],
          request: { param: [{ "@_name": "ws.op", "@_fixed": "op" }] },
          "@_id": "m",
          "@_name": "GET",
        } as unknown as WadlNode,
        resourceTypeId: "r",
        wsOp: "op",
        pathParam: undefined,
        schemas: {},
      });
      expect(op.summary?.length).toBe(120);
      expect(op.description).toBe(long);
    });

    it("omits summary, description and operationId when absent", () => {
      const op = build({
        method: {
          request: { param: [{ "@_name": "ws.op", "@_fixed": "op" }] },
          "@_name": "GET",
        } as unknown as WadlNode,
        resourceTypeId: "r",
        wsOp: "op",
        pathParam: undefined,
        schemas: {},
      });
      expect(op.summary).toBeUndefined();
      expect(op.description).toBeUndefined();
      expect(op.operationId).toBeUndefined();
      expect(op.responses["200"]).toEqual({ description: "Successful response" });
    });

    it("skips nameless params and emits optional query params without required/description", () => {
      const op = build({
        method: {
          request: {
            param: [
              { "@_fixed": "x" },
              { "@_name": "ws.op", "@_fixed": "op" },
              { "@_name": "foo" },
            ],
          },
          "@_name": "GET",
        } as unknown as WadlNode,
        resourceTypeId: "r",
        wsOp: "op",
        pathParam: undefined,
        schemas: {},
      });
      const foo = op.parameters?.find((p) => p.name === "foo");
      expect(foo).toEqual({ name: "foo", in: "query", schema: { type: "string" } });
      expect(op.parameters?.map((p) => p.name)).toEqual(["ws.op", "foo"]);
    });

    it("omits the request body when a form has no body params", () => {
      const op = build({
        method: {
          request: {
            representation: {
              "@_mediaType": "application/x-www-form-urlencoded",
              param: [{ "@_name": "ws.op", "@_fixed": "op" }],
            },
          },
          "@_name": "POST",
        } as unknown as WadlNode,
        resourceTypeId: "r",
        wsOp: "op",
        pathParam: undefined,
        schemas: {},
      });
      expect(op.requestBody).toBeUndefined();
    });

    it("omits required[] on a form body when no param is required", () => {
      const op = build({
        method: {
          request: {
            representation: {
              "@_mediaType": "application/x-www-form-urlencoded",
              param: [
                { "@_name": "ws.op", "@_fixed": "op" },
                { "@_name": "optional" },
              ],
            },
          },
          "@_name": "POST",
        } as unknown as WadlNode,
        resourceTypeId: "r",
        wsOp: "op",
        pathParam: undefined,
        schemas: {},
      });
      const schema = op.requestBody?.content[
        "application/x-www-form-urlencoded"
      ]?.schema as OpenApiSchema;
      expect(schema.properties).toEqual({ optional: { type: "string" } });
      expect(schema.required).toBeUndefined();
    });

    it("handles a named operation with no request at all", () => {
      const op = build({
        method: { "@_name": "GET" } as unknown as WadlNode,
        resourceTypeId: "r",
        wsOp: "op",
        pathParam: undefined,
        schemas: {},
      });
      expect(op.parameters?.map((p) => p.name)).toEqual(["ws.op"]);
      expect(op.requestBody).toBeUndefined();
    });
  });
});
