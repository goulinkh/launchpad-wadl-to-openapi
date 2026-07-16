import { describe, it, expect } from "vitest";
import { Result } from "better-result";
import buildApiUrl from "../buildApiUrl.ts";

describe("buildApiUrl", () => {
  describe("apiUrl passthrough", () => {
    it("returns apiUrl verbatim when it already ends with a slash", () => {
      const res = buildApiUrl({
        apiUrl: "https://api.launchpad.test/1.0/",
        instance: "ignored",
        version: "ignored",
      });
      expect(Result.isOk(res)).toBe(true);
      expect(res.unwrap()).toBe("https://api.launchpad.test/1.0/");
    });

    it("appends a trailing slash when apiUrl lacks one", () => {
      const res = buildApiUrl({
        apiUrl: "https://api.launchpad.test/1.0",
        instance: "ignored",
        version: "ignored",
      });
      expect(res.unwrap()).toBe("https://api.launchpad.test/1.0/");
    });
  });

  describe("instance derivation", () => {
    it("derives https://api.<instance>/<version>/ from a bare host", () => {
      const res = buildApiUrl({ instance: "launchpad.net", version: "devel" });
      expect(res.unwrap()).toBe("https://api.launchpad.net/devel/");
    });

    it("does not double the api. prefix when instance already starts with api.", () => {
      const res = buildApiUrl({ instance: "api.launchpad.net", version: "1.0" });
      expect(res.unwrap()).toBe("https://api.launchpad.net/1.0/");
    });

    it("extracts the host when instance is given as a full URL", () => {
      const res = buildApiUrl({
        instance: "https://launchpad.net/some/path",
        version: "beta",
      });
      expect(res.unwrap()).toBe("https://api.launchpad.net/beta/");
    });
  });

  describe("errors", () => {
    it("returns a WadlUrlError for a malformed instance URL", () => {
      const res = buildApiUrl({ instance: "http://[invalid", version: "1.0" });
      expect(Result.isError(res)).toBe(true);
      if (!Result.isError(res)) throw new Error("expected a WadlUrlError result");
      expect(res.error._tag).toBe("WadlUrlError");
      expect(res.error.instance).toBe("http://[invalid");
    });
  });
});
