#!/usr/bin/env node
import { createProgram } from "./command/create-program.ts";
import { loadRepoEnv } from "./config/load-repo-env.ts";
import { printFailure } from "./report/print-report.ts";

try {
  loadRepoEnv();
  await createProgram().parseAsync();
} catch (error) {
  printFailure(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
