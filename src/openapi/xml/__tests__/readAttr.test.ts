import { describe, it, expect } from "vitest";
import readAttr from "../readAttr.ts";

describe("readAttr", () => {
  it("reads an attribute stored under the @_ prefix", () => {
    expect(readAttr({ "@_name": "person" }, "name")).toBe("person");
  });

  it("coerces non-string attribute values to strings", () => {
    expect(readAttr({ "@_count": 5 }, "count")).toBe("5");
    expect(readAttr({ "@_flag": true }, "flag")).toBe("true");
  });

  it("returns undefined when the attribute is absent", () => {
    expect(readAttr({ "@_other": "x" }, "name")).toBeUndefined();
    expect(readAttr({}, "name")).toBeUndefined();
  });

  it("returns undefined for non-object input", () => {
    expect(readAttr(null, "name")).toBeUndefined();
    expect(readAttr(undefined, "name")).toBeUndefined();
    expect(readAttr("string", "name")).toBeUndefined();
    expect(readAttr(42, "name")).toBeUndefined();
  });
});
