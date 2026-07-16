import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import type { WadlNode } from "#wadl";
import { sampleWadl } from "../../../../testing/fixtures.ts";
import collectOpParams from "../collectOpParams.ts";

const app = parseWadl(sampleWadl).unwrap();

function method(resourceTypeId: string, id: string): WadlNode {
  const rt = (app.resource_type as WadlNode[]).find(
    (r: WadlNode) => r["@_id"] === resourceTypeId,
  ) as WadlNode;
  return (rt.method as WadlNode[]).find((m) => m["@_id"] === id) as WadlNode;
}

describe("collectOpParams", () => {
  it("reads a GET operation's query params, excluding ws.op", () => {
    const { params, formEncoded } = collectOpParams(
      method("people", "people-getByName"),
    );
    expect(formEncoded).toBe(false);
    expect(params).toEqual([
      {
        name: "name",
        schema: { type: "string", description: "The person name." },
        required: true,
      },
    ]);
  });

  it("reads a POST form operation's fields with formEncoded true", () => {
    const { params, formEncoded } = collectOpParams(
      method("people", "people-newTeam"),
    );
    expect(formEncoded).toBe(true);
    expect(params.map((p) => p.name)).toEqual([
      "display_name",
      "subscription_policy",
    ]);
    expect(params[0]?.required).toBe(true);
    expect(params[1]?.required).toBe(false);
    expect(params[1]?.schema).toMatchObject({
      type: "string",
      enum: ["Open", "Moderated"],
    });
  });

  it("returns no params for a method without a request", () => {
    const { params, formEncoded } = collectOpParams(
      method("person", "person-delete"),
    );
    expect(params).toEqual([]);
    expect(formEncoded).toBe(false);
  });

  it("skips params that have no name attribute", () => {
    const inline = {
      request: {
        param: [
          { "@_name": "ws.op", "@_fixed": "x" },
          { "@_style": "query" },
        ],
      },
    } as unknown as WadlNode;
    const { params } = collectOpParams(inline);
    expect(params).toEqual([]);
  });
});
