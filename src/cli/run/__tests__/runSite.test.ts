import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Result } from "better-result";
import runSite from "../runSite.ts";
import { optionsSchema } from "../../schemas.ts";
import { DEFAULT_SITE_DIR } from "../../constants.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";

describe("runSite", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "runsite-"));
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
    await rm(dir, { recursive: true, force: true });
  });

  it("writes a spec file and index.html to the output directory", async () => {
    const options = optionsSchema.parse({
      command: "site",
      output: dir,
      versions: "1.0",
    });
    const result = await runSite(options);
    expect(Result.isOk(result)).toBe(true);
    const entries = (await readdir(dir)).sort();
    expect(entries).toEqual(["index.html", "launchpad-1.0.openapi.yaml"]);
    const index = await readFile(join(dir, "index.html"), "utf8");
    expect(index).toContain("launchpad-1.0.openapi.yaml");
  });

  it("writes one spec per requested version", async () => {
    const options = optionsSchema.parse({
      command: "site",
      output: dir,
      versions: "1.0,beta",
    });
    const result = await runSite(options);
    expect(Result.isOk(result)).toBe(true);
    const entries = (await readdir(dir)).sort();
    expect(entries).toEqual([
      "index.html",
      "launchpad-1.0.openapi.yaml",
      "launchpad-beta.openapi.yaml",
    ]);
  });

  it("titles the page after the requested instance", async () => {
    const options = optionsSchema.parse({
      command: "site",
      instance: "qastaging.launchpad.net",
      output: dir,
      versions: "1.0",
    });
    const result = await runSite(options);
    expect(Result.isOk(result)).toBe(true);
    const index = await readFile(join(dir, "index.html"), "utf8");
    const title = /<title>(.*)<\/title>/.exec(index)?.[1];
    expect(title).toContain("qastaging.launchpad.net");
  });

  it("falls back to the default site directory when no output is given", async () => {
    const cwd = process.cwd();
    process.chdir(dir);
    try {
      const options = optionsSchema.parse({ command: "site", versions: "1.0" });
      const result = await runSite(options);
      expect(Result.isOk(result)).toBe(true);
      const entries = (await readdir(join(dir, DEFAULT_SITE_DIR))).sort();
      expect(entries).toContain("index.html");
    } finally {
      process.chdir(cwd);
    }
  });
});
