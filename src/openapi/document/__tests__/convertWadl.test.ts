import { describe, it, expect } from "vitest";
import { Result } from "better-result";
import { parseWadl } from "#wadl";
import { emptyWadl, sampleWadl } from "../../../../testing/fixtures.ts";
import convertWadl from "../convertWadl.ts";

const app = parseWadl(sampleWadl).unwrap();

describe("convertWadl", () => {
  it("assembles the full OpenAPI document from the fixture", () => {
    const doc = convertWadl(app, "1.0").unwrap();
    expect(doc.openapi).toBe("3.0.3");
    expect(doc.servers).toEqual([{ url: "https://api.launchpad.test/1.0" }]);
    expect(doc.info.version).toBe("1.0");
    expect(doc.info.title).toBe("Launchpad Web Service API");
    expect(Object.keys(doc.paths).sort()).toEqual([
      "/",
      "/me",
      "/me?ws.op=getMembers",
      "/people",
      "/people?ws.op=getByName",
      "/people?ws.op=newTeam",
      "/{branch}",
      "/{branch}?ws.op=getByPath",
    ]);
    // Schemas and callable paths are emitted for every regular resource type.
    expect(Object.keys(doc.components.schemas).sort()).toEqual([
      "branch-diff",
      "branch-full",
      "person-diff",
      "person-full",
      "person-page",
      "service-root-json",
    ]);
    expect(doc.tags).toEqual([
      { name: "branch" },
      { name: "people" },
      { name: "person" },
      { name: "service-root" },
    ]);
  });

  it("resolves top-level collections to their real service-root URLs", () => {
    const doc = convertWadl(app, "1.0", {
      people_collection_link: "https://api.launchpad.test/1.0/humans",
      me_link: "https://api.launchpad.test/1.0/people/+me",
    }).unwrap();
    expect(Object.keys(doc.paths).sort()).toEqual([
      "/",
      "/humans",
      "/humans?ws.op=getByName",
      "/humans?ws.op=newTeam",
      "/people/+me",
      "/people/+me?ws.op=getMembers",
      "/{branch}",
      "/{branch}?ws.op=getByPath",
    ]);
  });

  it("errors with ConversionError when there are no resource types", () => {
    const res = convertWadl(parseWadl(emptyWadl).unwrap());
    expect(Result.isError(res)).toBe(true);
    if (Result.isError(res)) {
      expect(res.error._tag).toBe("ConversionError");
    }
  });

  it("derives the version from the base's last path segment when omitted", () => {
    expect(convertWadl(app).unwrap().info.version).toBe("1.0");
  });

  it("yields an empty version and server url when the base is empty", () => {
    const minimal = parseWadl(
      `<?xml version="1.0"?>
<wadl:application xmlns:wadl="http://research.sun.com/wadl/2006/10" xmlns="http://research.sun.com/wadl/2006/10">
  <wadl:resources/>
  <wadl:resource_type id="thing"><wadl:method name="GET" id="thing-get"/></wadl:resource_type>
</wadl:application>`,
    ).unwrap();
    const doc = convertWadl(minimal).unwrap();
    expect(doc.info.version).toBe("");
    expect(doc.servers).toEqual([{ url: "" }]);
  });
});
