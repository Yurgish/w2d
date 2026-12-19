import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { Result } from "@w2d/core";
import type { CliError } from "../shared/cli-error.types.ts";
import { checkConfig } from "./check-config.ts";
import type { Config } from "./config.schema.ts";
import { readConfigJson } from "./read-config-json.ts";

type ConfigJson = Record<string, unknown>;

/**
 * `update` gets the file as the user left it and returns it with its changes,
 * so settings edited by hand stay and defaults that are not written can still change.
 */
export async function updateConfigFile(
  path: string,
  update: (file: ConfigJson) => ConfigJson,
): Promise<Result<Config, CliError>> {
  const json = await readConfigJson(path);
  if (!json.ok) {
    return json;
  }
  const updated = update(isObject(json.value) ? json.value : {});
  const checked = checkConfig(updated, path);
  if (!checked.ok) {
    return checked;
  }
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(updated, null, 2)}\n`);
  return checked;
}

function isObject(value: unknown): value is ConfigJson {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
