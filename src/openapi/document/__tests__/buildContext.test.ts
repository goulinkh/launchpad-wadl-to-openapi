import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import type { WadlApplication } from "#wadl";
import { emptyWadl, sampleWadl } from "../../../../testing/fixtures.ts";
import buildContext from "../buildContext.ts";

const context = buildContext(parseWadl(sampleWadl).unwrap());

describe("buildContext", () => {
  it("indexes representations by id", () => {
    expect(Object.keys(context.representations).sort()).toEqual([
      "branch-diff",
      "branch-full",
      "person-diff",
      "person-full",
      "person-page",
      "person-xhtml",
      "service-root-json",
    ]);
  });

  it("indexes resource types by id", () => {
    expect(Object.keys(context.resourceTypes)).toEqual([
      "service-root",
      "people",
      "person",
      "person-page-resource",
      "branch",
      "HostedFile",
      "ScalarValue",
    ]);
  });

  it("derives top-level path segments from the service root links", () => {
    expect(context.toplevel).toEqual({ people: "people", person: "me" });
  });

  it("builds the JSON component schemas", () => {
    expect(Object.keys(context.schemas).sort()).toEqual([
      "branch-diff",
      "branch-full",
      "person-diff",
      "person-full",
      "person-page",
      "service-root-json",
    ]);
  });

  describe("edge cases", () => {
    it("yields empty maps when there is no service root or content", () => {
      const context = buildContext(parseWadl(emptyWadl).unwrap());
      expect(context.representations).toEqual({});
      expect(context.resourceTypes).toEqual({});
      expect(context.toplevel).toEqual({});
      expect(context.schemas).toEqual({});
    });

    it("skips nodes without ids and links that yield no segment", () => {
      const app = {
        representation: [
          { "@_id": "service-root-json" },
          {},
          {
            "@_id": "service-root-json",
            param: [
              { "@_name": "no_link" },
              { "@_name": "str_link", link: "not-an-object" },
              {
                "@_name": "bad_link",
                link: { "@_resource_type": "no-fragment" },
              },
              {
                "@_name": "thing_name",
                link: { "@_resource_type": "https://x/#thing" },
              },
              { link: { "@_resource_type": "https://x/#anon" } },
            ],
          },
        ],
        resource_type: [{ "@_id": "thing" }, {}],
      } as unknown as WadlApplication;
      const context = buildContext(app);
      expect(context.toplevel).toEqual({ thing: "thing_name", anon: "" });
      expect(Object.keys(context.resourceTypes)).toEqual(["thing"]);
      expect(context.schemas).toEqual({});
    });
  });
});
