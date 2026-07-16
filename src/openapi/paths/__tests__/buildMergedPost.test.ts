import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import type { WadlNode } from "#wadl";
import buildContext from "../../document/buildContext.ts";
import type { OpenApiSchema } from "../../types.ts";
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

const build = (
  args: Parameters<typeof buildMergedPost>[0],
): Record<string, any> => buildMergedPost(args) as Record<string, any>;

describe("buildMergedPost", () => {
  it("builds a form body with a required ws.op enum and union fields", () => {
    const op = build({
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

    const body = op.requestBody;
    expect(body.required).toBe(true);
    const schema = body.content["application/x-www-form-urlencoded"].schema;
    expect(Object.keys(schema.properties)).toEqual([
      "ws.op",
      "display_name",
      "subscription_policy",
    ]);
    expect(schema.properties["ws.op"]).toMatchObject({
      type: "string",
      enum: ["newTeam"],
      example: "newTeam",
    });
    expect(schema.required).toEqual(["ws.op"]);
    // union fields carry placeholder examples
    expect(schema.properties.display_name.example).toBe("display_name");
    expect(schema.properties.subscription_policy.example).toBe("Open");

    expect(op.description).toContain("Named POST operations");
    expect(op.description).toContain("`ws.op=newTeam`");
    // newTeam has no JSON response representation -> body-less success.
    expect(op.responses["200"]).toEqual({ description: "Successful response" });
  });

  it("dedupes union fields shared across operations and applies the path param", () => {
    const op = build({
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
    const schema =
      op.requestBody.content["application/x-www-form-urlencoded"].schema;
    expect(Object.keys(schema.properties)).toEqual([
      "ws.op",
      "display_name",
      "subscription_policy",
    ]);
  });

  it("tolerates a named op with no fixed ws.op and no doc", () => {
    const inlinePost = {
      "@_id": "x-post",
      "@_name": "POST",
      request: {
        representation: {
          "@_mediaType": "application/x-www-form-urlencoded",
          param: [{ "@_name": "ws.op", "@_style": "query" }],
        },
      },
    } as unknown as WadlNode;
    const op = build({
      resourceTypeId: "x",
      namedMethods: [inlinePost],
      pathParam: undefined,
      resourceTypeDoc: undefined,
      schemas: context.schemas,
    });
    const schema =
      op.requestBody.content["application/x-www-form-urlencoded"].schema;
    expect(schema.properties["ws.op"].enum).toEqual([""]);
    expect(op.description).toContain("`ws.op=`()");
  });
});
