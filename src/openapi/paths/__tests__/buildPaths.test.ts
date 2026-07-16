import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import buildContext from "../../document/buildContext.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";
import buildPaths from "../buildPaths.ts";
import type { OpenApiSchema } from "../../types.ts";

const context = buildContext(parseWadl(sampleWadl).unwrap());
const paths = buildPaths(context);

describe("buildPaths", () => {
  it("emits exactly the expected path set", () => {
    expect(Object.keys(paths).sort()).toEqual([
      "/",
      "/me",
      "/me/getMembers",
      "/people",
      "/people/getByName",
      "/people/newTeam",
      "/{branch}",
      "/{branch}/getByPath",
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

  it("excludes special and page-resource types", () => {
    const keys = Object.keys(paths);
    expect(keys).not.toContain("/{HostedFile}");
    expect(keys).not.toContain("/{ScalarValue}");
    expect(keys.some((k) => k.includes("person-page-resource"))).toBe(false);
  });

  it("excludes invalid HTTP methods like FOO", () => {
    // person => /me; its FOO method must not appear as an operation.
    expect(Object.keys(paths["/me"] ?? {}).sort()).toEqual([
      "delete",
      "get",
      "patch",
      "put",
    ]);
  });

  it("uses a concrete segment for top-level types and a template otherwise", () => {
    // people is top-level ("/people"); branch is templated ("/{branch}").
    expect(paths["/people"]?.get?.parameters).toBeUndefined();
    expect(
      (paths["/{branch}"]?.get?.parameters as OpenApiSchema[] | undefined)?.[0],
    ).toEqual({
      name: "branch",
      in: "path",
      required: true,
      description: "URL path segment identifying the branch resource.",
      schema: { type: "string" },
    });
  });

  it("emits named operations as distinct sub-paths", () => {
    expect(paths["/people/getByName"]?.get?.operationId).toBe("people-getByName");
    expect(paths["/people/newTeam"]?.post?.operationId).toBe("people-newTeam");
    expect(paths["/me/getMembers"]?.get?.operationId).toBe("person-getMembers");
    expect(paths["/{branch}/getByPath"]?.get?.operationId).toBe("branch-getByPath");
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
