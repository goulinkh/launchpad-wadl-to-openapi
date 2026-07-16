#!/usr/bin/env node
import { Result } from "better-result";
import { runCli } from "#cli";

const result = await runCli(process.argv.slice(2));
if (Result.isError(result)) {
  process.stderr.write(`error: ${result.error.message}\n`);
  process.exit(1);
}
