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

function paramNames(operation: LooseOp): unknown[] {
  return ((operation.parameters ?? []) as OpenApiSchema[]).map(
    (p) => (p as Record<string, unknown>).name,
  );
}

describe("buildPaths", () => {
  it("maps the service root to '/'", () => {
    const get = op("/", "get");
    expect(get.operationId).toBe("service-root-get");
    expect(get.responses["200"].content["application/json"].schema).toEqual({
      $ref: "#/components/schemas/service-root-json",
    });
  });

  it("emits base and named-op endpoints for every regular resource", () => {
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
  });

  it("excludes special and page-resource types", () => {
    for (const key of Object.keys(paths)) {
      expect(key).not.toContain("HostedFile");
      expect(key).not.toContain("ScalarValue");
      expect(key).not.toContain("page-resource");
    }
  });

  it("drops invalid HTTP methods like FOO", () => {
    expect(Object.keys(paths["/me"] as object)).not.toContain("foo");
  });

  it("gives each named GET its own endpoint, response schema, and no ws.op param", () => {
    const getByName = op("/people?ws.op=getByName", "get");
    expect(paramNames(getByName)).toEqual(["name"]);
    expect(paramNames(getByName)).not.toContain("ws.op");
    expect(getByName.responses["200"].content["application/json"].schema).toEqual(
      { $ref: "#/components/schemas/person-full" },
    );
    expect(op("/people", "get").responses["200"].content["application/json"].schema).toEqual(
      { $ref: "#/components/schemas/person-page" },
    );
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
    expect(op("/me", "patch").requestBody.content["application/json"].schema).toEqual(
      { $ref: "#/components/schemas/person-diff" },
    );
  });

  describe("templated entries via a manual context", () => {
    const manual: ConversionContext = {
      representations: {},
      resourceTypes: {
        // `distribution` has a curated example -> addressable, emitted.
        distribution: {
          "@_id": "distribution",
          method: [
            { "@_id": "distribution-get", "@_name": "GET" },
            {
              "@_id": "distribution-getThing",
              "@_name": "GET",
              request: { param: [{ "@_name": "ws.op", "@_fixed": "getThing" }] },
            },
            { "@_id": "distribution-no-name" },
          ],
        },
        // `source_package_publishing_history` has a curated composite example.
        source_package_publishing_history: {
          "@_id": "source_package_publishing_history",
          method: [
            {
              "@_id": "source_package_publishing_history-changelogUrl",
              "@_name": "GET",
              request: {
                param: [{ "@_name": "ws.op", "@_fixed": "changelogUrl" }],
              },
            },
          ],
        },
        // `widget` has no curated example -> editable placeholder path.
        widget: {
          "@_id": "widget",
          method: [
            {
              "@_id": "widget-poke",
              "@_name": "GET",
              request: { param: [{ "@_name": "ws.op", "@_fixed": "poke" }] },
            },
          ],
        },
      },
      toplevel: {},
      schemas: {},
    };
    const manualPaths = buildPaths(manual);

    it("keys an addressable entry by a templated path with a seeded variable", () => {
      // distribution's example "ubuntu" is a single segment -> "/{distribution}".
      const base = manualPaths["/{distribution}"] as Record<string, LooseOp>;
      const getOp = base.get as LooseOp;
      const pathParam = (getOp.parameters as OpenApiSchema[])[0] as Record<
        string,
        unknown
      >;
      expect(pathParam.name).toBe("distribution");
      expect(pathParam.in).toBe("path");
      expect((pathParam.schema as Record<string, unknown>).default).toBe(
        "ubuntu",
      );
      expect(Object.keys(base)).toEqual(["get"]);
    });

    it("attaches the path variable to a templated resource's named op", () => {
      const named = manualPaths["/{distribution}?ws.op=getThing"] as Record<
        string,
        LooseOp
      >;
      expect(paramNames(named.get as LooseOp)).toContain("distribution");
    });

    it("keys a curated composite entry by literal markers and named variables", () => {
      const changelog = manualPaths[
        "/{distribution}/+archive/{archive}/+sourcepub/{id}?ws.op=changelogUrl"
      ] as Record<string, LooseOp>;
      const get = changelog.get as LooseOp;
      expect(get.operationId).toBe(
        "source_package_publishing_history-changelogUrl",
      );
      expect(paramNames(get)).toEqual(["distribution", "archive", "id"]);
      const seg = (name: string): LooseOp =>
        (get.parameters as LooseOp[]).find((p) => p.name === name) as LooseOp;
      expect(seg("distribution").schema.default).toBe("ubuntu");
      expect(seg("archive").schema.default).toBe("primary");
      expect(seg("id").schema.default).toBe("18325396");
    });

    it("emits an editable placeholder path for a type without an example", () => {
      const poke = manualPaths["/{widget}?ws.op=poke"] as Record<
        string,
        LooseOp
      >;
      const get = poke.get as LooseOp;
      expect(get.operationId).toBe("widget-poke");
      const pathParam = get.parameters[0] as LooseOp;
      expect(pathParam.name).toBe("widget");
      expect(pathParam.in).toBe("path");
      expect(pathParam.required).toBe(true);
      // No fabricated default: the URL is assigned by Launchpad at runtime.
      expect(pathParam.schema).not.toHaveProperty("default");
    });
  });
});
