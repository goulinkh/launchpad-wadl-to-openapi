import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import type { WadlApplication } from "#wadl";
import { emptyWadl, sampleWadl } from "../../../../testing/fixtures.ts";
import buildContext from "../buildContext.ts";

const app = parseWadl(sampleWadl).unwrap();
const context = buildContext(app);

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

  it("derives name-based segments when no service-root links are given", () => {
    expect(context.toplevel).toEqual({ people: "people", person: "me" });
  });

  it("uses the real service-root URLs when links are supplied", () => {
    const real = buildContext(
      app,
      {
        people_collection_link: "https://api.launchpad.test/1.0/humans",
        me_link: "https://api.launchpad.test/1.0/people/+me",
      },
      "https://api.launchpad.test/1.0",
    );
    // people_collection_link -> /humans; me_link -> /people/+me, both with the
    // base stripped to a relative segment.
    expect(real.toplevel).toEqual({
      people: "humans",
      person: "people/+me",
    });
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
      const empty = buildContext(parseWadl(emptyWadl).unwrap());
      expect(empty.representations).toEqual({});
      expect(empty.resourceTypes).toEqual({});
      expect(empty.toplevel).toEqual({});
      expect(empty.schemas).toEqual({});
    });

    it("skips nodes without ids and links that yield no segment", () => {
      const synthetic = {
        representation: [
          { "@_id": "keep-me" },
          {},
          {
            "@_id": "service-root-json",
            param: [
              { "@_name": "no_link_collection_link" },
              { "@_name": "str_link_link", link: "not-an-object" },
              {
                "@_name": "bad_link",
                link: { "@_resource_type": "no-fragment" },
              },
              {
                "@_name": "widgets_collection_link",
                link: { "@_resource_type": "https://x/#widget" },
              },
              {
                "@_name": "gadget_link",
                link: { "@_resource_type": "https://x/#gadget" },
              },
            ],
          },
        ],
        resource_type: [{ "@_id": "thing" }, {}],
      } as unknown as WadlApplication;
      const ctx = buildContext(synthetic);
      // Only links with a resolvable target survive; the suffix is stripped.
      expect(ctx.toplevel).toEqual({ widget: "widgets", gadget: "gadget" });
      expect(Object.keys(ctx.resourceTypes)).toEqual(["thing"]);
      expect(Object.keys(ctx.representations).sort()).toEqual([
        "keep-me",
        "service-root-json",
      ]);
      expect(ctx.schemas).toEqual({});
    });
  });
});
