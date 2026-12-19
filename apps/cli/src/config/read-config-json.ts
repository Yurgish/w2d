import { readFile } from "node:fs/promises";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { CliError } from "../shared/cli-error.types.ts";

/** The file as it is, not checked yet. `undefined` if there is no file. */
export async function readConfigJson(path: string): Promise<Result<unknown, CliError>> {
  let text: string;
  try {
    text = await readFile(path, "utf8");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return ok(undefined);
    }
    throw error;
  }

  try {
    // Some Windows editors put a byte order mark at the start.
    return ok(JSON.parse(text.replace(/^﻿/u, "")));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return err({ code: "config", message: `${path} is not valid JSON: ${reason}` });
  }
}
