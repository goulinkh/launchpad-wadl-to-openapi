import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import buildParamSchema from "../buildParamSchema.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";

describe("buildParamSchema", () => {
  describe("link params", () => {
    it("builds a URI string annotated with the linked resource type", () => {
      const param = {
        "@_name": "self_link",
        link: { "@_resource_type": "https://api.launchpad.test/1.0/#person" },
      };
      expect(buildParamSchema(param)).toEqual({
        type: "string",
        format: "uri",
        "x-lp-resource-type": "person",
      });
    });

    it("omits x-lp-resource-type when the link has no fragment", () => {
      const param = {
        "@_name": "self_link",
        link: { "@_resource_type": "https://api.launchpad.test/1.0/" },
      };
      expect(buildParamSchema(param)).toEqual({ type: "string", format: "uri" });
    });

    it("omits x-lp-resource-type when the link has no resolvable child", () => {
      const param = { "@_name": "self_link", link: [] };
      expect(buildParamSchema(param)).toEqual({ type: "string", format: "uri" });
    });
  });

  describe("non-link params", () => {
    it("builds a string enum for option params", () => {
      const param = {
        "@_name": "subscription_policy",
        option: [{ "@_value": "Open" }, { "@_value": "Moderated" }],
      };
      expect(buildParamSchema(param)).toEqual({
        type: "string",
        enum: ["Open", "Moderated"],
      });
    });

    it("builds integers for total_size and start", () => {
      expect(buildParamSchema({ "@_name": "total_size" })).toEqual({
        type: "integer",
      });
      expect(buildParamSchema({ "@_name": "start" })).toEqual({
        type: "integer",
      });
    });

    it("builds an array of objects for entries", () => {
      expect(buildParamSchema({ "@_name": "entries" })).toEqual({
        type: "array",
        items: { type: "object" },
      });
    });

    it("builds a plain string for other named params", () => {
      expect(buildParamSchema({ "@_name": "http_etag" })).toEqual({
        type: "string",
      });
    });

    it("builds a plain string for params without a name", () => {
      expect(buildParamSchema({})).toEqual({ type: "string" });
    });
  });

  describe("documentation", () => {
    it("adds the doc text as the description", () => {
      const param = { "@_name": "name", doc: { "#text": "The name." } };
      expect(buildParamSchema(param).description).toBe("The name.");
    });

    it("omits the description when there is no doc", () => {
      expect(buildParamSchema({ "@_name": "name" }).description).toBeUndefined();
    });
  });

  it("builds the self_link schema from a real parsed WADL param", () => {
    const app = parseWadl(sampleWadl).unwrap();
    const person = (app.representation as Record<string, unknown>[]).find(
      (r) => r["@_id"] === "person-full",
    );
    expect(buildParamSchema((person!.param as Record<string, unknown>[])[0]!)).toEqual({
      type: "string",
      format: "uri",
      "x-lp-resource-type": "person",
      description: "The canonical link to this resource.",
    });
  });
});
