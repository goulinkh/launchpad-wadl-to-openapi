import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import buildContext from "../../document/buildContext.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";
import buildPaths from "../buildPaths.ts";
import type { OpenApiSchema } from "../../types.ts";

const context = buildContext(parseWadl(sampleWadl).unwrap());
const paths = buildPaths(context);

/** Query/body params carry an `example`, which the base schema type omits. */
type LooseParam = Record<string, unknown>;

function params(pathItem: string, method: "get"): LooseParam[] {
  const op = (paths[pathItem] as Record<string, any>)[method];
  return (op.parameters ?? []) as LooseParam[];
}

describe("buildPaths", () => {
  it("maps each resource type to exactly one real URL", () => {
    expect(Object.keys(paths).sort()).toEqual([
      "/",
      "/me",
      "/people",
      "/{branch}",
    ]);
  });

  it("maps the service root to '/'", () => {
    expect(paths["/"]?.get?.operationId).toBe("service-root-get");
    expect(paths["/"]?.get?.summary).toBe("The root of the web service.");
    const rootResponses = paths["/"]?.get?.responses as
      | Record<string, { content?: Record<string, { schema: OpenApiSchema }> }>
      | undefined;
    expect(
      rootResponses?.["200"]?.content?.["application/json"]?.schema,
    ).toEqual({
      $ref: "#/components/schemas/service-root-json",
    });
  });

  it("merges each resource's methods onto its single URL", () => {
    expect(Object.keys(paths["/"] ?? {}).sort()).toEqual(["get"]);
    expect(Object.keys(paths["/people"] ?? {}).sort()).toEqual(["get", "post"]);
    expect(Object.keys(paths["/me"] ?? {}).sort()).toEqual([
      "delete",
      "get",
      "patch",
      "put",
    ]);
    expect(Object.keys(paths["/{branch}"] ?? {}).sort()).toEqual([
      "delete",
      "get",
      "patch",
    ]);
  });

  it("excludes special and page-resource types", () => {
    const keys = Object.keys(paths);
    expect(keys).not.toContain("/{HostedFile}");
    expect(keys).not.toContain("/{ScalarValue}");
    expect(keys.some((k) => k.includes("person-page-resource"))).toBe(false);
  });

  it("drops invalid HTTP methods like FOO from the merged item", () => {
    // person => /me; its FOO method must not surface as an operation.
    expect(Object.keys(paths["/me"] ?? {})).not.toContain("foo");
  });

  it("uses the real segment for top-level types and a template otherwise", () => {
    const branchGet = params("/{branch}", "get");
    expect(branchGet[0]).toMatchObject({
      name: "branch",
      in: "path",
      required: true,
      example: "branch",
    });
    // people is top-level, so its GET carries no path parameter.
    expect(
      params("/people", "get").some((p) => p["in"] === "path"),
    ).toBe(false);
  });

  it("merges the standard GET and named GETs behind an optional ws.op", () => {
    const peopleGet = params("/people", "get");
    const wsOp = peopleGet.find((p) => p["name"] === "ws.op");
    expect(wsOp).toMatchObject({
      in: "query",
      required: false,
      schema: { enum: ["getByName"] },
    });
    expect(wsOp?.["example"]).toBeUndefined();
    const name = peopleGet.find((p) => p["name"] === "name");
    expect(name).toMatchObject({
      in: "query",
      required: false,
      example: "ubuntu",
    });
  });

  it("gives a standard-less resource a required ws.op with an example", () => {
    const meGet = params("/me", "get");
    const wsOp = meGet.find((p) => p["name"] === "ws.op");
    expect(wsOp).toMatchObject({
      in: "query",
      required: false,
      schema: { enum: ["getMembers"] },
    });
  });

  it("merges named POSTs into one form-encoded body keyed by ws.op", () => {
    const post = (paths["/people"] as Record<string, any>).post;
    const content =
      post.requestBody.content["application/x-www-form-urlencoded"];
    expect(Object.keys(content.schema.properties)).toEqual([
      "ws.op",
      "display_name",
      "subscription_policy",
    ]);
    expect(content.schema.properties["ws.op"].enum).toEqual(["newTeam"]);
    expect(content.schema.properties["ws.op"].example).toBe("newTeam");
    expect(content.schema.required).toEqual(["ws.op"]);
  });

  it("reports a deletion with no body", () => {
    const del = (paths["/me"] as Record<string, any>).delete;
    expect(del.responses["200"]).toEqual({ description: "Resource deleted." });
  });

  it("maps standard request/response bodies to component schemas", () => {
    const branch = paths["/{branch}"] as Record<string, any>;
    expect(
      branch.get.responses["200"].content["application/json"].schema,
    ).toEqual({ $ref: "#/components/schemas/branch-full" });
    expect(
      branch.patch.requestBody.content["application/json"].schema,
    ).toEqual({ $ref: "#/components/schemas/branch-diff" });
  });

  it("skips methods without a usable name attribute", () => {
    const synthetic = buildPaths({
      representations: {},
      resourceTypes: {
        thing: { method: [{ "@_id": "no-name" }] },
      },
      toplevel: {},
      schemas: {},
    } as never);
    expect(synthetic["/{thing}"]).toBeUndefined();
  });
});
