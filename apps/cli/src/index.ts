#!/usr/bin/env node
import { createProgram } from "#command/create-program.ts";
import { loadRepoEnv } from "#composition/load-repo-env.ts";
import { readEnvironment } from "#composition/read-environment.ts";
import { printFailure } from "#report/print-report.ts";

try {
  loadRepoEnv();
  await createProgram(readEnvironment()).parseAsync();
} catch (error) {
  printFailure(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
