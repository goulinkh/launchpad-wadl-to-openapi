import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import type { WadlNode } from "#wadl";
import buildContext from "../../document/buildContext.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";
import findResponseRef from "../findResponseRef.ts";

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

describe("findResponseRef", () => {
  it("resolves a response representation href to a schema ref", () => {
    expect(findResponseRef(method("person", "person-get"), context.schemas)).toEqual({
      $ref: "#/components/schemas/person-full",
    });
  });

  it("returns undefined when the method has no response", () => {
    expect(
      findResponseRef(method("person", "person-delete"), context.schemas),
    ).toBeUndefined();
  });

  it("returns undefined when the response has no representation", () => {
    // people-newTeam's response carries only a header param, no representation.
    expect(
      findResponseRef(method("people", "people-newTeam"), context.schemas),
    ).toBeUndefined();
  });

  it("returns undefined when the href points at an unknown schema", () => {
    const node = {
      response: { representation: { "@_href": "#nonexistent" } },
    } as unknown as WadlNode;
    expect(findResponseRef(node, context.schemas)).toBeUndefined();
  });

  it("returns undefined when the representation has no href", () => {
    const node = {
      response: { representation: {} },
    } as unknown as WadlNode;
    expect(findResponseRef(node, context.schemas)).toBeUndefined();
  });
});
