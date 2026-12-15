import { readFile } from "node:fs/promises";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { z } from "zod";
import type { CliError } from "../shared/cli-error.types.ts";
import { Config } from "./config.schema.ts";

/** Returns `undefined` if there is no file yet. */
export async function loadConfig(path: string): Promise<Result<Config | undefined, CliError>> {
  let text: string;
  try {
    text = await readFile(path, "utf8");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return ok(undefined);
    }
    throw error;
  }

  let json: unknown;
  try {
    // Some Windows editors put a byte order mark at the start.
    json = JSON.parse(text.replace(/^\uFEFF/u, ""));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return err({ code: "config", message: `${path} is not valid JSON: ${reason}` });
  }

  const parsed = Config.safeParse(json);
  return parsed.success
    ? ok(parsed.data)
    : err({
        code: "config",
        message: `Wrong settings in ${path}\n${z.prettifyError(parsed.error)}`,
      });
}
