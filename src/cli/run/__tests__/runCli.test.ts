import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Result } from "better-result";
import runCli from "../runCli.ts";
import { USAGE } from "../../constants.ts";
import { sampleWadl } from "../../../../testing/fixtures.ts";

describe("runCli", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "runcli-"));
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

  describe("help and errors", () => {
    it("prints usage for --help and returns Ok", async () => {
      const spy = vi
        .spyOn(process.stdout, "write")
        .mockImplementation(() => true);
      const result = await runCli(["--help"]);
      expect(Result.isOk(result)).toBe(true);
      expect(spy).toHaveBeenCalledWith(USAGE);
    });

    it("returns a CliError for an invalid option value", async () => {
      const result = await runCli(["--format", "xml"]);
      expect(Result.isError(result)).toBe(true);
      if (!Result.isError(result)) throw new Error("expected an error");
      expect(result.error._tag).toBe("CliError");
      expect(result.error.message).toContain("Invalid options:");
      expect(result.error.message).toContain("format");
    });

    it("returns a CliError for an unknown argument", async () => {
      const result = await runCli(["--nope", "value"]);
      expect(Result.isError(result)).toBe(true);
      if (!Result.isError(result)) throw new Error("expected an error");
      expect(result.error._tag).toBe("CliError");
      expect(result.error.message).toBe("Unknown argument: --nope");
    });
  });

  describe("dispatch", () => {
    it("dispatches to the site command", async () => {
      const result = await runCli([
        "site",
        "--output",
        dir,
        "--versions",
        "1.0",
      ]);
      expect(Result.isOk(result)).toBe(true);
      expect((await readdir(dir)).sort()).toEqual([
        "index.html",
        "launchpad-1.0.openapi.yaml",
      ]);
    });

    it("dispatches to the convert command from a local file", async () => {
      const input = join(dir, "spec.wadl");
      await writeFile(input, sampleWadl, "utf8");
      const output = join(dir, "out.yaml");
      const result = await runCli([
        "convert",
        "--input",
        input,
        "--version",
        "1.0",
        "--output",
        output,
      ]);
      expect(Result.isOk(result)).toBe(true);
      expect(await readFile(output, "utf8")).toContain("openapi: 3.0.3");
    });
  });
});
