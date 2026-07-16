import { afterEach, beforeEach, describe, it, expect } from "vitest";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Result } from "better-result";
import readInput from "../readInput.ts";

describe("readInput", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "readinput-"));
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it("reads an existing file as UTF-8 text", async () => {
    const path = join(dir, "spec.wadl");
    await writeFile(path, "<wadl/>", "utf8");
    const result = await readInput(path);
    expect(Result.isOk(result)).toBe(true);
    expect(result.unwrap()).toBe("<wadl/>");
  });

  it("returns a CliError for a nonexistent path", async () => {
    const path = join(dir, "missing.wadl");
    const result = await readInput(path);
    expect(Result.isError(result)).toBe(true);
    if (!Result.isError(result)) throw new Error("expected an error");
    expect(result.error._tag).toBe("CliError");
    expect(result.error.message).toBe(`Failed to read ${path}`);
  });
});
