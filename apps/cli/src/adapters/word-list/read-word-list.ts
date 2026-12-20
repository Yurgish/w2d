import { readFile } from "node:fs/promises";
import { buffer } from "node:stream/consumers";
import type { LookupInput, Result } from "@w2d/core";
import { err } from "@w2d/core";
import type { CliError } from "#shared/cli-error.types.ts";
import { errorMessage } from "#shared/error-message.ts";
import { parseWordList } from "./parse-word-list.ts";

const FROM_INPUT = "-";

/** `-` reads what another program gives. */
export async function readWordList(
  path: string,
  input: NodeJS.ReadableStream,
): Promise<Result<readonly LookupInput[], CliError>> {
  let text: string;
  try {
    const bytes = path === FROM_INPUT ? await buffer(input) : await readFile(path);
    // Strict: a file in another encoding must not become words of wrong letters.
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch (error) {
    return err({ code: "list_unreadable", path, detail: errorMessage(error) });
  }
  return parseWordList(text);
}
