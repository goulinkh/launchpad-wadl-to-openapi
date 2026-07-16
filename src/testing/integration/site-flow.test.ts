import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { access, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Result } from "better-result";
import { runCli } from "#cli";
import { sampleWadl } from "../../../testing/fixtures.ts";

describe("site flow integration", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "site-flow-"));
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

  it("builds a Scalar site with a spec and an index wiring them together", async () => {
    const result = await runCli(["site", "--output", dir, "--versions", "1.0"]);
    expect(Result.isOk(result)).toBe(true);

    const specPath = join(dir, "launchpad-1.0.openapi.yaml");
    const indexPath = join(dir, "index.html");
    await expect(access(specPath)).resolves.toBeUndefined();
    await expect(access(indexPath)).resolves.toBeUndefined();

    const spec = await readFile(specPath, "utf8");
    expect(spec).toContain("openapi: 3.0.3");

    const index = await readFile(indexPath, "utf8");
    expect(index).toContain(
      "https://cdn.jsdelivr.net/npm/@scalar/api-reference",
    );
    expect(index).toContain("launchpad-1.0.openapi.yaml");
  });
});
