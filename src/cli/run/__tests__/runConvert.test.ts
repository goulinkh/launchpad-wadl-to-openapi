import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Result } from "better-result";
import runConvert from "../runConvert.ts";
import { optionsSchema } from "../../schemas.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";

describe("runConvert", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "runconvert-"));
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        status: 200,
        text: async () => sampleWadl,
      })),
    );
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    await rm(dir, { recursive: true, force: true });
  });

  it("writes the converted spec to the output file", async () => {
    const path = join(dir, "launchpad.openapi.yaml");
    const options = optionsSchema.parse({ version: "1.0", output: path });
    const result = await runConvert(options);
    expect(Result.isOk(result)).toBe(true);
    const written = await readFile(path, "utf8");
    expect(written).toContain("openapi: 3.0.3");
    expect(written).toMatch(/version:\s*["']?1\.0["']?/);
  });

  it("writes the converted spec to stdout when no output is given", async () => {
    const spy = vi
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
    const options = optionsSchema.parse({ version: "1.0", format: "json" });
    const result = await runConvert(options);
    expect(Result.isOk(result)).toBe(true);
    expect(spy).toHaveBeenCalledOnce();
    expect(String(spy.mock.calls[0]?.[0])).toContain('"openapi": "3.0.3"');
  });
});
