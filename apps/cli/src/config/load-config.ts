import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { CliError } from "../shared/cli-error.types.ts";
import { checkConfig } from "./check-config.ts";
import type { Config } from "./config.schema.ts";
import { readConfigJson } from "./read-config-json.ts";

/** Returns `undefined` if there is no file yet. */
export async function loadConfig(path: string): Promise<Result<Config | undefined, CliError>> {
  const json = await readConfigJson(path);
  if (!json.ok) {
    return json;
  }
  return json.value === undefined ? ok(undefined) : checkConfig(json.value, path);
}
