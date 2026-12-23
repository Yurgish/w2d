import { readFile } from "node:fs/promises";
import { buffer } from "node:stream/consumers";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { CliError } from "#shared/cli-error.types.ts";
import { errorMessage } from "#shared/error-message.ts";

export const FROM_INPUT = "-";

/** `-` reads what another program gives. */
export async function readListText(
  path: string,
  input: NodeJS.ReadableStream,
): Promise<Result<string, CliError>> {
  try {
    const bytes = path === FROM_INPUT ? await buffer(input) : await readFile(path);
    // Strict: a file in another encoding must not become words of wrong letters.
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    // A zero byte is in documents and pictures, never in text that a person wrote.
    return text.includes("\0")
      ? err({
          code: "list_unreadable",
          path,
          detail: "it has zero bytes, so it is not a text file",
        })
      : ok(text);
  } catch (error) {
    return err({ code: "list_unreadable", path, detail: errorMessage(error) });
  }
}
