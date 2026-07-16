import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import collectDocText from "../collectDocText.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";

describe("collectDocText", () => {
  it("collects the text of a simple doc child", () => {
    expect(collectDocText({ doc: { "#text": "a" } })).toBe("a");
  });

  it("takes the first doc when doc is an array", () => {
    expect(collectDocText({ doc: [{ "#text": "first" }, { "#text": "second" }] })).toBe(
      "first",
    );
  });

  it("gathers nested and mixed content depth-first", () => {
    const node = {
      doc: {
        "#text": "lead",
        child: { "#text": "nested" },
        items: ["one", "two"],
        count: 3,
        empty: null,
      },
    };
    expect(collectDocText(node)).toBe("lead nested one two 3");
  });

  it("collapses runs of whitespace", () => {
    expect(collectDocText({ doc: { "#text": "a   b\n\tc" } })).toBe("a b c");
  });

  it("skips attribute keys prefixed with @_", () => {
    expect(collectDocText({ doc: { "@_title": "skip me", "#text": "keep" } })).toBe(
      "keep",
    );
  });

  it("returns undefined when there is no doc child", () => {
    expect(collectDocText({})).toBeUndefined();
    expect(collectDocText(undefined)).toBeUndefined();
  });

  it("returns undefined when the doc text is empty or whitespace only", () => {
    expect(collectDocText({ doc: { "#text": "   " } })).toBeUndefined();
    expect(collectDocText({ doc: {} })).toBeUndefined();
  });

  it("reads documentation from a real parsed WADL node", () => {
    const app = parseWadl(sampleWadl).unwrap();
    const person = (app.representation as Record<string, unknown>[]).find(
      (r) => r["@_id"] === "person-full",
    );
    const selfLink = (person!.param as Record<string, unknown>[])[0];
    expect(collectDocText(selfLink)).toBe("The canonical link to this resource.");
  });
});
