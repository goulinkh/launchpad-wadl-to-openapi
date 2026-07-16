import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Result } from "better-result";
import loadSpec from "../loadSpec.ts";
import { optionsSchema } from "../../schemas.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";

describe("loadSpec", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "loadspec-"));
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    await rm(dir, { recursive: true, force: true });
  });

  it("fetches and converts a spec over the network", async () => {
    // loadSpec now fetches twice: the WADL (Accept wadl+xml) and the
    // service-root JSON (Accept application/json). One response object that
    // answers both text() and json() satisfies either call.
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => sampleWadl,
      json: async () => ({
        people_collection_link: "https://api.launchpad.test/1.0/people",
      }),
    }));
    vi.stubGlobal("fetch", fetchMock);
    const options = optionsSchema.parse({ version: "1.0" });
    const result = await loadSpec(options, "1.0");
    expect(Result.isOk(result)).toBe(true);
    const document = result.unwrap();
    expect(document.openapi).toBe("3.0.3");
    expect(document.info.version).toBe("1.0");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("reads and converts from a local --input file without fetching", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const path = join(dir, "spec.wadl");
    await writeFile(path, sampleWadl, "utf8");
    const options = optionsSchema.parse({ input: path, version: "1.0" });
    const result = await loadSpec(options, "1.0");
    expect(Result.isOk(result)).toBe(true);
    expect(result.unwrap().info.version).toBe("1.0");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("propagates a fetch failure as a WadlFetchError", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: false, status: 500, text: async () => "" })),
    );
    const options = optionsSchema.parse({ version: "1.0" });
    const result = await loadSpec(options, "1.0");
    expect(Result.isError(result)).toBe(true);
    if (!Result.isError(result)) throw new Error("expected an error");
    expect(result.error._tag).toBe("WadlFetchError");
  });
});
