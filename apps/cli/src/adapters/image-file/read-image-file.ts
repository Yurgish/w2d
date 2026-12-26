import { readFile } from "node:fs/promises";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { CliError } from "#shared/cli-error.types.ts";
import { errorMessage } from "#shared/error-message.ts";

export async function readImageFile(path: string): Promise<Result<Uint8Array, CliError>> {
  try {
    return ok(await readFile(path));
  } catch (error) {
    return err({ code: "image_file_unreadable", path, detail: errorMessage(error) });
  }
}
