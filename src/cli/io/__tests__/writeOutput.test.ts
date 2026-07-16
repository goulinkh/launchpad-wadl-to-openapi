import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Result } from "better-result";
import writeOutput from "../writeOutput.ts";

describe("writeOutput", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "writeoutput-"));
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await rm(dir, { recursive: true, force: true });
  });

  it("writes to stdout when no output path is given", async () => {
    const spy = vi
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
    const result = await writeOutput(undefined, "hello");
    expect(Result.isOk(result)).toBe(true);
    expect(spy).toHaveBeenCalledWith("hello");
  });

  it("writes to a real file when a path is given", async () => {
    const path = join(dir, "out.yaml");
    const result = await writeOutput(path, "openapi: 3.0.3\n");
    expect(Result.isOk(result)).toBe(true);
    expect(await readFile(path, "utf8")).toBe("openapi: 3.0.3\n");
  });

  it("returns a CliError when the path cannot be written", async () => {
    // Writing to a directory path fails with EISDIR.
    const result = await writeOutput(dir, "text");
    expect(Result.isError(result)).toBe(true);
    if (!Result.isError(result)) throw new Error("expected an error");
    expect(result.error._tag).toBe("CliError");
    expect(result.error.message).toBe(`Failed to write ${dir}`);
  });
});
