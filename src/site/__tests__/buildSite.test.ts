import { afterEach, describe, it, expect } from "vitest";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Result } from "better-result";
import buildSite from "../buildSite.ts";
import { SiteWriteError } from "../errors.ts";
import type { SiteSpec } from "../types.ts";

const specs: SiteSpec[] = [
  {
    version: "1.0",
    filename: "launchpad-1.0.openapi.yaml",
    content: "openapi: 3.0.3\n",
  },
];

let dirs: string[] = [];

async function makeDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), "buildSite-"));
  dirs.push(dir);
  return dir;
}

afterEach(async () => {
  await Promise.all(
    dirs.map((dir) => rm(dir, { recursive: true, force: true })),
  );
  dirs = [];
});

describe("buildSite", () => {
  it("writes the spec files and index.html into the output dir", async () => {
    const base = await makeDir();
    const outputDir = join(base, "site");

    const result = await buildSite(outputDir, specs, "Docs");

    expect(Result.isOk(result)).toBe(true);

    const spec = await readFile(
      join(outputDir, "launchpad-1.0.openapi.yaml"),
      "utf8",
    );
    expect(spec).toBe("openapi: 3.0.3\n");

    const index = await readFile(join(outputDir, "index.html"), "utf8");
    expect(index).toContain("launchpad-1.0.openapi.yaml");
    expect(index).toContain("<title>Docs</title>");
  });

  it("returns Err(SiteWriteError) when the output dir cannot be created", async () => {
    const base = await makeDir();
    const filePath = join(base, "blocker");
    await writeFile(filePath, "i am a file", "utf8");
    const outputDir = join(filePath, "site");

    const result = await buildSite(outputDir, specs, "Docs");

    expect(Result.isError(result)).toBe(true);
    if (Result.isError(result)) {
      expect(result.error).toBeInstanceOf(SiteWriteError);
      expect(result.error._tag).toBe("SiteWriteError");
      expect(result.error.path).toBe(outputDir);
    }
  });

  it("returns Err(SiteWriteError) when a spec file cannot be written", async () => {
    const outputDir = await makeDir();
    const badSpecs: SiteSpec[] = [
      { version: "1.0", filename: "sub/nested.yaml", content: "x" },
    ];

    const result = await buildSite(outputDir, badSpecs, "Docs");

    expect(Result.isError(result)).toBe(true);
    if (Result.isError(result)) {
      expect(result.error._tag).toBe("SiteWriteError");
      expect(result.error.path).toBe(join(outputDir, "sub/nested.yaml"));
    }
  });

  it("returns Err(SiteWriteError) when index.html cannot be written", async () => {
    const outputDir = await makeDir();
    // Make index.html a directory so writing the file fails (EISDIR).
    await mkdir(join(outputDir, "index.html"));

    const result = await buildSite(outputDir, [], "Docs");

    expect(Result.isError(result)).toBe(true);
    if (Result.isError(result)) {
      expect(result.error._tag).toBe("SiteWriteError");
      expect(result.error.path).toBe(join(outputDir, "index.html"));
    }
  });
});
