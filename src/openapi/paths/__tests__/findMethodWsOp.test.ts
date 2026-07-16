import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import type { WadlNode } from "#wadl";
import { sampleWadl } from "../../../../testing/fixtures.ts";
import findMethodWsOp from "../findMethodWsOp.ts";

const app = parseWadl(sampleWadl).unwrap();

function method(resourceTypeId: string, id: string): WadlNode {
  const rt = (app.resource_type as WadlNode[]).find(
    (r: WadlNode) => r["@_id"] === resourceTypeId,
  ) as WadlNode;
  return (rt.method as WadlNode[]).find(
    (m) => m["@_id"] === id,
  ) as WadlNode;
}

describe("findMethodWsOp", () => {
  it("reads a ws.op param placed directly in the request", () => {
    expect(findMethodWsOp(method("person", "person-getMembers"))).toBe(
      "getMembers",
    );
  });

  it("reads a ws.op param nested in a request representation", () => {
    expect(findMethodWsOp(method("people", "people-newTeam"))).toBe("newTeam");
  });

  it("returns undefined when the method has no request", () => {
    expect(findMethodWsOp(method("person", "person-get"))).toBeUndefined();
  });

  it("returns undefined when the request has no ws.op param", () => {
    const node = {
      request: { param: { "@_name": "other", "@_fixed": "x" } },
    } as unknown as WadlNode;
    expect(findMethodWsOp(node)).toBeUndefined();
  });

  it("returns the (undefined) fixed value when ws.op lacks a fixed attribute", () => {
    const node = {
      request: { param: [{ "@_name": "ws.op" }] },
    } as unknown as WadlNode;
    expect(findMethodWsOp(node)).toBeUndefined();
  });
});
