import { describe, it, expect, vi, afterEach } from "vitest";
import { Result } from "better-result";
import parseWadl from "../parseWadl.ts";
import { sampleWadl, notWadl } from "../../../testing/fixtures.ts";
import { XMLParser } from "fast-xml-parser";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("parseWadl", () => {
  describe("valid documents", () => {
    it("parses sampleWadl into an application with representations and resource types", () => {
      const res = parseWadl(sampleWadl);
      expect(Result.isOk(res)).toBe(true);
      const app = res.unwrap();
      expect(app.representation).toBeDefined();
      expect(app.resource_type).toBeDefined();
      expect(Array.isArray(app.representation)).toBe(true);
      expect(Array.isArray(app.resource_type)).toBe(true);
    });

    it("replaces &nbsp; and flattens <wadl:doc> inner markup to plain text", () => {
      const app = parseWadl(sampleWadl).unwrap();
      const aboutDoc = (app.doc as Array<Record<string, string>>).find(
        (d) => d["@_title"] === "About this service",
      );
      expect(aboutDoc).toBeDefined();
      const text = aboutDoc!["#text"];
      // <a href="...">the help</a> is flattened: the anchor markup is gone but
      // the inner text remains.
      expect(text).toContain("the help");
      expect(text).not.toContain("<a");
      expect(text).not.toContain("</a>");
      expect(text).not.toContain("href");
      // &nbsp; was replaced by a space, so no literal entity survives.
      expect(text).not.toContain("&nbsp;");
    });
  });

  describe("invalid documents", () => {
    it("returns a WadlParseError when the <application> root is missing", () => {
      const res = parseWadl(notWadl);
      expect(Result.isError(res)).toBe(true);
      if (!Result.isError(res)) throw new Error("expected a WadlParseError result");
      expect(res.error._tag).toBe("WadlParseError");
      expect(res.error.message).toContain("missing <application> root element");
    });

    it("returns a WadlParseError with a cause for malformed XML", () => {
      const res = parseWadl("<a><");
      expect(Result.isError(res)).toBe(true);
      if (!Result.isError(res)) throw new Error("expected a WadlParseError result");
      expect(res.error._tag).toBe("WadlParseError");
      expect(res.error.cause).toBeDefined();
    });

    it("stringifies a non-Error thrown by the parser into the message", () => {
      vi.spyOn(XMLParser.prototype, "parse").mockImplementation(() => {
        throw "boom-string";
      });
      const res = parseWadl("<application/>");
      if (!Result.isError(res)) {
        throw new Error("expected a WadlParseError result");
      }
      expect(res.error._tag).toBe("WadlParseError");
      expect(res.error.message).toContain("boom-string");
      expect(res.error.cause).toBe("boom-string");
    });
  });
});
