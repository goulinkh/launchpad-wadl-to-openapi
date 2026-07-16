import { describe, it, expect } from "vitest";
import { Result } from "better-result";
import parseArgs from "../parseArgs.ts";

describe("parseArgs", () => {
  describe("commands and help", () => {
    it("captures the convert command token", () => {
      const result = parseArgs(["convert"]);
      expect(Result.isOk(result)).toBe(true);
      expect(result.unwrap()).toEqual({ help: false, raw: { command: "convert" } });
    });

    it("captures the site command token", () => {
      const result = parseArgs(["site"]);
      expect(result.unwrap().raw.command).toBe("site");
    });

    it("sets help for --help", () => {
      expect(parseArgs(["--help"]).unwrap().help).toBe(true);
    });

    it("sets help for -h", () => {
      expect(parseArgs(["-h"]).unwrap().help).toBe(true);
    });

    it("defaults help to false with no help flag", () => {
      expect(parseArgs([]).unwrap().help).toBe(false);
    });

    it("skips undefined argv holes", () => {
      const argv = ["convert"];
      argv[2] = "site";
      const parsed = parseArgs(argv).unwrap();
      expect(parsed.help).toBe(false);
      expect(parsed.raw.command).toBe("site");
    });
  });

  describe("flag mapping", () => {
    it("maps long flags to their schema key", () => {
      const raw = parseArgs(["--api-url", "https://api.example/1.0/"]).unwrap().raw;
      expect(raw.apiUrl).toBe("https://api.example/1.0/");
    });

    it("maps the -o alias to output", () => {
      const raw = parseArgs(["-o", "out.yaml"]).unwrap().raw;
      expect(raw.output).toBe("out.yaml");
    });

    it("collects multiple flags and the command together", () => {
      const raw = parseArgs([
        "site",
        "--instance",
        "example.test",
        "--format",
        "json",
      ]).unwrap().raw;
      expect(raw).toEqual({
        command: "site",
        instance: "example.test",
        format: "json",
      });
    });
  });

  describe("errors", () => {
    it("rejects an unknown long flag", () => {
      const result = parseArgs(["--bogus", "value"]);
      expect(Result.isError(result)).toBe(true);
      if (!Result.isError(result)) throw new Error("expected an error");
      expect(result.error._tag).toBe("CliError");
      expect(result.error.message).toBe("Unknown argument: --bogus");
    });

    it("rejects a non-flag, non-command argument", () => {
      const result = parseArgs(["nonsense"]);
      expect(Result.isError(result)).toBe(true);
      if (!Result.isError(result)) throw new Error("expected an error");
      expect(result.error.message).toBe("Unknown argument: nonsense");
    });

    it("rejects a flag missing its value", () => {
      const result = parseArgs(["--output"]);
      expect(Result.isError(result)).toBe(true);
      if (!Result.isError(result)) throw new Error("expected an error");
      expect(result.error._tag).toBe("CliError");
      expect(result.error.message).toBe("Missing value for --output");
    });
  });
});
