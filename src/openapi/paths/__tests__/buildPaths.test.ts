import { describe, expect, it } from "vitest";
import { parseWadl } from "#wadl";
import buildContext from "../../document/buildContext.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";
import type { ConversionContext, OpenApiSchema } from "../../types.ts";
import buildPaths from "../buildPaths.ts";

const context = buildContext(parseWadl(sampleWadl).unwrap());
const paths = buildPaths(context);

/** Loose view of an operation for reaching example/schema fields in tests. */
type LooseOp = Record<string, any>;

function op(pathKey: string, method: string): LooseOp {
  return (paths[pathKey] as Record<string, LooseOp>)[method] as LooseOp;
}

describe("buildPaths", () => {
  it("maps the service root to '/'", () => {
    const get = op("/", "get");
    expect(get.operationId).toBe("service-root-get");
    expect(get.responses["200"].content["application/json"].schema).toEqual({
      $ref: "#/components/schemas/service-root-json",
    });
  });

  it("emits one base path per resource plus one endpoint per named op", () => {
    expect(Object.keys(paths).sort()).toEqual([
      "/",
      "/me",
      "/me?ws.op=getMembers",
      "/people",
      "/people?ws.op=getByName",
      "/people?ws.op=newTeam",
      "/{branch}",
      "/{branch}?ws.op=getByPath",
    ]);
  });

  it("keeps standard methods on the base path", () => {
    expect(Object.keys(paths["/people"] as object)).toEqual(["get"]);
    expect(Object.keys(paths["/me"] as object).sort()).toEqual([
      "delete",
      "get",
      "patch",
      "put",
    ]);
    expect(Object.keys(paths["/{branch}"] as object).sort()).toEqual([
      "delete",
      "get",
      "patch",
    ]);
  });

  it("excludes special and page-resource types", () => {
    for (const key of Object.keys(paths)) {
      expect(key).not.toContain("HostedFile");
      expect(key).not.toContain("ScalarValue");
      expect(key).not.toContain("page-resource");
    }
  });

  it("drops invalid HTTP methods like FOO", () => {
    const methods = Object.keys(paths["/me"] as object);
    expect(methods).not.toContain("foo");
  });

  it("uses the real segment for top-level types and a template otherwise", () => {
    // people (collection) and person (me_link) are top-level; branch is not.
    expect(paths["/people"]).toBeDefined();
    expect(paths["/me"]).toBeDefined();
    expect(paths["/{branch}"]).toBeDefined();
    const branchGet = op("/{branch}", "get");
    const pathParam = (branchGet.parameters as OpenApiSchema[]).find(
      (p) => (p as Record<string, unknown>).in === "path",
    ) as Record<string, unknown>;
    expect(pathParam.name).toBe("branch");
    expect(pathParam.example).toBe("branch");
  });

  it("gives each named GET its own endpoint, response schema, and no ws.op param", () => {
    const getByName = op("/people?ws.op=getByName", "get");
    const names = (getByName.parameters as OpenApiSchema[]).map(
      (p) => (p as Record<string, unknown>).name,
    );
    expect(names).toEqual(["name"]);
    expect(names).not.toContain("ws.op");
    expect(getByName.responses["200"].content["application/json"].schema).toEqual(
      { $ref: "#/components/schemas/person-full" },
    );
    // distinct from the list GET's page schema
    expect(op("/people", "get").responses["200"].content["application/json"].schema).toEqual(
      { $ref: "#/components/schemas/person-page" },
    );
  });

  it("attaches the path param to a templated resource's named op", () => {
    const getByPath = op("/{branch}?ws.op=getByPath", "get");
    const params = (getByPath.parameters as OpenApiSchema[]).map(
      (p) => (p as Record<string, unknown>).name,
    );
    expect(params).toContain("branch");
    expect(params).toContain("path");
    expect(params).not.toContain("ws.op");
  });

  it("emits a named POST as a form-encoded endpoint without ws.op in the body", () => {
    const post = op("/people?ws.op=newTeam", "post");
    const body =
      post.requestBody.content["application/x-www-form-urlencoded"].schema;
    expect(Object.keys(body.properties).sort()).toEqual([
      "display_name",
      "subscription_policy",
    ]);
    expect(Object.keys(body.properties)).not.toContain("ws.op");
    expect(body.properties.display_name.example).toBeDefined();
  });

  it("reports a deletion with no body and maps write bodies to schemas", () => {
    expect(op("/me", "delete").responses["200"]).toEqual({
      description: "Resource deleted.",
    });
    expect(op("/me", "put").requestBody.content["application/json"].schema).toEqual(
      { $ref: "#/components/schemas/person-full" },
    );
    expect(op("/{branch}", "patch").requestBody.content["application/json"].schema).toEqual(
      { $ref: "#/components/schemas/branch-diff" },
    );
  });

  it("skips methods without a usable name attribute", () => {
    const manual: ConversionContext = {
      representations: {},
      resourceTypes: {
        widget: {
          "@_id": "widget",
          method: [{ "@_id": "no-name" }],
        },
      },
      toplevel: { widget: "widgets" },
      schemas: {},
    };
    const result = buildPaths(manual);
    expect(result["/widgets"]).toBeUndefined();
  });
});
