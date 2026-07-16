import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import buildRepresentationSchema from "../buildRepresentationSchema.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";

describe("buildRepresentationSchema", () => {
  it("builds properties, skips [*] and nameless params, and populates required", () => {
    const representation = {
      param: [
        {
          "@_name": "name",
          "@_path": "$['name']",
          "@_required": "true",
          doc: { "#text": "The name." },
        },
        { "@_name": "http_etag" },
        {
          "@_name": "entry_links",
          "@_path": "$['entries'][*]['self_link']",
          link: { "@_resource_type": "https://x/#person" },
        },
        { "@_path": "$" },
      ],
    };
    expect(buildRepresentationSchema(representation, {})).toEqual({
      type: "object",
      properties: {
        name: { type: "string", description: "The name." },
        http_etag: { type: "string" },
      },
      required: ["name"],
    });
  });

  it("omits properties and required for an empty representation", () => {
    expect(buildRepresentationSchema({}, {})).toEqual({ type: "object" });
  });

  it("omits required when no param is marked required", () => {
    const representation = {
      param: { "@_name": "name", "@_path": "$['name']", "@_required": "false" },
    };
    const schema = buildRepresentationSchema(representation, {});
    expect(schema).toEqual({
      type: "object",
      properties: { name: { type: "string" } },
    });
    expect(schema.required).toBeUndefined();
  });

  it("types entries as items referencing the entry type's -full schema", () => {
    const app = parseWadl(sampleWadl).unwrap();
    const page = (app.representation as Record<string, unknown>[]).find(
      (r) => r["@_id"] === "person-page",
    );
    const schema = buildRepresentationSchema(page!, { "person-full": true });
    expect(schema.properties).toEqual({
      total_size: { type: "integer" },
      start: { type: "integer" },
      entries: {
        type: "array",
        items: { $ref: "#/components/schemas/person-full" },
      },
    });
    expect(schema.required).toEqual(["total_size", "start", "entries"]);
  });

  it("falls back to a generic object when the -full schema is absent", () => {
    const app = parseWadl(sampleWadl).unwrap();
    const page = (app.representation as Record<string, unknown>[]).find(
      (r) => r["@_id"] === "person-page",
    );
    const schema = buildRepresentationSchema(page!, {});
    expect((schema.properties as Record<string, unknown>).entries).toEqual({
      type: "array",
      items: { type: "object" },
    });
  });

  it("keeps the generic object when the self_link has no resource type", () => {
    const representation = {
      param: [
        { "@_name": "entries", "@_path": "$['entries']", "@_required": "true" },
        {
          "@_name": "entry_links",
          "@_path": "$['entries'][*]['self_link']",
          link: {},
        },
      ],
    };
    const schema = buildRepresentationSchema(representation, {
      "x-full": true,
    });
    expect((schema.properties as Record<string, unknown>).entries).toEqual({
      type: "array",
      items: { type: "object" },
    });
  });

  it("keeps the generic object when the self_link param has no link", () => {
    const representation = {
      param: [
        { "@_name": "entries", "@_path": "$['entries']", "@_required": "true" },
        { "@_name": "entry_links", "@_path": "$['entries'][*]['self_link']" },
      ],
    };
    const schema = buildRepresentationSchema(representation, {
      "x-full": true,
    });
    expect((schema.properties as Record<string, unknown>).entries).toEqual({
      type: "array",
      items: { type: "object" },
    });
  });
});
