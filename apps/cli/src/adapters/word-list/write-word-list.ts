import { writeFile } from "node:fs/promises";
import { basename, dirname, extname, join } from "node:path";
import type { LookupInput, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { CliError } from "#shared/cli-error.types.ts";
import { errorMessage } from "#shared/error-message.ts";
import { CONTEXT_SEPARATOR } from "./parse-word-list.ts";

/** `words.txt` → `words.w2d.txt`, in the same folder and written as the user gave it. */
export function formattedListPath(path: string): string {
  return join(dirname(path), `${basename(path, extname(path))}.w2d.txt`);
}

export function wordListLine({ text, context }: LookupInput): string {
  return context === undefined ? text : `${text} ${CONTEXT_SEPARATOR} ${context}`;
}

/** Without `overwrite`, an existing file fails with `list_exists`. */
export async function writeWordList(
  path: string,
  words: readonly LookupInput[],
  { overwrite }: { overwrite: boolean },
): Promise<Result<undefined, CliError>> {
  const text = `${words.map(wordListLine).join("\n")}\n`;
  try {
    await writeFile(path, text, { flag: overwrite ? "w" : "wx" });
    return ok(undefined);
  } catch (error) {
    const exists = error instanceof Error && "code" in error && error.code === "EEXIST";
    return err(
      exists
        ? { code: "list_exists", path }
        : { code: "list_not_saved", path, detail: errorMessage(error) },
    );
  }
}
