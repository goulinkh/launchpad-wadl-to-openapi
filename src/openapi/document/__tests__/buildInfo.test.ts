import { describe, it, expect } from "vitest";
import { parseWadl } from "#wadl";
import type { WadlApplication } from "#wadl";
import { HYPERMEDIA_NOTE } from "../../constants.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";
import buildInfo from "../buildInfo.ts";

const app = parseWadl(sampleWadl).unwrap();

describe("buildInfo", () => {
  it("uses the fixed API title and echoes the version verbatim", () => {
    const info = buildInfo(app, "2.5");
    expect(info.title).toBe("Launchpad Web Service API");
    expect(info.version).toBe("2.5");
  });

  it("leads with the About-service doc and appends the hypermedia note", () => {
    const description = buildInfo(app, "1.0").description as string;
    expect(description.startsWith("The service.")).toBe(true);
    expect(description.endsWith(HYPERMEDIA_NOTE)).toBe(true);
  });

  it("renders other titled docs as bold-titled sections", () => {
    const description = buildInfo(app, "1.0").description as string;
    expect(description).toContain("**About version 1.0**\n\nVersion notes.");
  });

  it("excludes untitled non-About docs", () => {
    const description = buildInfo(app, "1.0").description as string;
    expect(description).not.toContain("Untitled application doc.");
  });

  it("skips docs with no text body", () => {
    const bare = { doc: [{ "@_title": "Empty" }] } as unknown as WadlApplication;
    expect(buildInfo(bare, "1.0").description).toBe(HYPERMEDIA_NOTE);
  });
});
