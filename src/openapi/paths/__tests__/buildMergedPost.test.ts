import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import type { WadlNode } from "#wadl";
import buildContext from "../../document/buildContext.ts";
import type { OpenApiOperation, OpenApiSchema } from "../../types.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";
import buildMergedPost from "../buildMergedPost.ts";

const app = parseWadl(sampleWadl).unwrap();
const context = buildContext(app);

function method(resourceTypeId: string, id: string): WadlNode {
  const rt = (app.resource_type as WadlNode[]).find(
    (r: WadlNode) => r["@_id"] === resourceTypeId,
  ) as WadlNode;
  return (rt.method as WadlNode[]).find((m) => m["@_id"] === id) as WadlNode;
}

const pathParam: OpenApiSchema = {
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
const formSchema = (op: OpenApiOperation): Record<string, unknown> => {
  const body = rec(op.requestBody);
  const content = rec(body.content);
  const media = rec(content["application/x-www-form-urlencoded"]);
  return rec(media.schema);
};
const okResponse = (op: OpenApiOperation): Record<string, unknown> =>
  rec(rec(op.responses)["200"]);

describe("buildMergedPost", () => {
  it("builds a form body with a required ws.op enum and union fields", () => {
    const op = buildMergedPost({
      resourceTypeId: "people",
      namedMethods: [method("people", "people-newTeam")],
      pathParam: undefined,
      resourceTypeDoc: "Collection of people.",
      schemas: context.schemas,
    });
    expect(op.tags).toEqual(["people"]);
    expect(op.summary).toBe("Collection of people.");
    expect(op.operationId).toBe("people-post");
    expect(op.parameters).toBeUndefined();

    const body = rec(op.requestBody);
    expect(body.required).toBe(true);
    const schema = formSchema(op);
    const properties = rec(schema.properties);
    expect(Object.keys(properties)).toEqual([
      "ws.op",
      "display_name",
      "subscription_policy",
    ]);
    expect(properties["ws.op"]).toMatchObject({
      type: "string",
      enum: ["newTeam"],
      example: "newTeam",
    });
    expect(schema.required).toEqual(["ws.op"]);
    // union fields carry placeholder examples
    expect(rec(properties.display_name).example).toBe("display_name");
    expect(rec(properties.subscription_policy).example).toBe("Open");

    expect(op.description).toContain("Named POST operations");
    expect(op.description).toContain("`ws.op=newTeam`");
    // newTeam has no JSON response representation -> body-less success.
    expect(okResponse(op)).toEqual({ description: "Successful response" });
  });

  it("dedupes union fields shared across operations and applies the path param", () => {
    const op = buildMergedPost({
      resourceTypeId: "people",
      namedMethods: [
        method("people", "people-newTeam"),
        method("people", "people-newTeam"),
      ],
      pathParam,
      resourceTypeDoc: undefined,
      schemas: context.schemas,
    });
    expect(op.summary).toBeUndefined();
    expect(op.parameters).toEqual([pathParam]);
    const properties = rec(formSchema(op).properties);
    expect(Object.keys(properties)).toEqual([
      "ws.op",
      "display_name",
      "subscription_policy",
    ]);
  });

  it("tolerates a named op with no fixed ws.op and no doc", () => {
    const inlineNamed = {
      "@_id": "x-op",
      "@_name": "POST",
      request: {
        representation: {
          "@_mediaType": "application/x-www-form-urlencoded",
          param: [
            { "@_name": "ws.op", "@_style": "query" },
            { "@_name": "field", "@_style": "query", "@_required": "false" },
          ],
        },
      },
    } as unknown as WadlNode;
    const op = buildMergedPost({
      resourceTypeId: "x",
      namedMethods: [inlineNamed],
      pathParam: undefined,
      resourceTypeDoc: undefined,
      schemas: context.schemas,
    });
    expect(op.operationId).toBe("x-post");
    const properties = rec(formSchema(op).properties);
    expect(Object.keys(properties)).toEqual(["ws.op", "field"]);
    expect(properties["ws.op"]).toMatchObject({ enum: [""], example: "" });
    // no fixed ws.op and no doc -> empty op name, no trailing description text.
    expect(op.description).toContain("`ws.op=`(field)");
    expect(okResponse(op)).toEqual({ description: "Successful response" });
  });
});
