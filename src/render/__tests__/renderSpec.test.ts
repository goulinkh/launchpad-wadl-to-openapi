import { describe, it, expect } from "vitest";
import { parse } from "yaml";
import { convertWadl } from "#openapi";
import { parseWadl } from "#wadl";
import renderSpec from "../renderSpec.ts";
import { sampleWadl } from "../../../testing/fixtures.ts";

const document = convertWadl(parseWadl(sampleWadl).unwrap(), "1.0").unwrap();

describe("renderSpec", () => {
  describe("json format", () => {
    it("produces parseable JSON ending with a newline", () => {
      const out = renderSpec(document, "json");
      expect(out.endsWith("\n")).toBe(true);
      expect(() => JSON.parse(out)).not.toThrow();
    });

    it("round-trips the document as JSON", () => {
      const out = renderSpec(document, "json");
      const parsed = JSON.parse(out);
      expect(parsed.openapi).toBe("3.0.3");
      expect(Object.keys(parsed.paths)).toEqual(Object.keys(document.paths));
    });

    it("pretty-prints with two-space indentation", () => {
      const out = renderSpec(document, "json");
      expect(out).toContain('\n  "openapi": "3.0.3"');
    });
  });

  describe("yaml format", () => {
    it("round-trips openapi and paths keys", () => {
      const out = renderSpec(document, "yaml");
      const parsed = parse(out);
      expect(parsed.openapi).toBe(document.openapi);
      expect(Object.keys(parsed.paths)).toEqual(Object.keys(document.paths));
    });

    it("deep-equals the source document after a YAML round-trip", () => {
      const out = renderSpec(document, "yaml");
      const parsed = parse(out);
      expect(parsed).toEqual(document);
    });
  });
});
