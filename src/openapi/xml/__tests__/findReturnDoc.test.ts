import { describe, expect, it } from "vitest";
import findReturnDoc from "../findReturnDoc.ts";

describe("findReturnDoc", () => {
  it("extracts only the return field from flattened WADL documentation", () => {
    const method = {
      doc: {
        "#text":
          "Summary. param source: The source. return: the .changes file URL for this source (a string). raises NotFoundError: If absent.",
      },
    };
    expect(findReturnDoc(method)).toBe(
      "the .changes file URL for this source (a string).",
    );
  });

  it("stops before a following type field", () => {
    const method = {
      doc: {
        "#text": "Summary. return: True if accepted. rtype: bool",
      },
    };
    expect(findReturnDoc(method)).toBe("True if accepted.");
  });

  it("returns undefined without a non-empty return field", () => {
    expect(findReturnDoc({ doc: { "#text": "Summary only." } })).toBeUndefined();
    expect(
      findReturnDoc({ doc: { "#text": "Summary. return: raises Error: Always." } }),
    ).toBeUndefined();
    expect(findReturnDoc({})).toBeUndefined();
  });
});
