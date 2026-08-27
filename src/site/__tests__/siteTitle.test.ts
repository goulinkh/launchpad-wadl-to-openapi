import { describe, it, expect } from "vitest";
import siteTitle from "../siteTitle.ts";

describe("siteTitle", () => {
  it("names the instance so side-by-side deployments differ", () => {
    expect(siteTitle("launchpad.net")).not.toBe(
      siteTitle("qastaging.launchpad.net"),
    );
    expect(siteTitle("qastaging.launchpad.net")).toContain(
      "qastaging.launchpad.net",
    );
  });

  it("keeps the Launchpad reference wording", () => {
    expect(siteTitle("launchpad.net")).toBe(
      "Launchpad Web Service API (launchpad.net) \u2014 Reference",
    );
  });
});
