import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { CommandDeps } from "#commands/commands.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { AddRequest, RequestFlags } from "./add-request.types.ts";
import { contextFromClipboard, requestFromClipboard } from "./from-clipboard.ts";
import { readList } from "./read-list.ts";

type Deps = Pick<CommandDeps, "readClipboard" | "readText" | "terminal">;

export async function readRequest(
  text: string,
  { clipboard = false, context, file, left = false }: RequestFlags,
  { readClipboard, readText, terminal }: Deps,
): Promise<Result<AddRequest, CliError>> {
  if (text !== "" && (left || file !== undefined)) {
    return err({ code: "word_and_list" });
  }
  if (left) {
    return ok({ kind: "left" });
  }
  if (file !== undefined) {
    const list = await readText(file);
    return list.ok ? readList(file, list.value) : list;
  }

  if (clipboard) {
    const copied = await readClipboard();
    if (!copied.ok) {
      return copied;
    }
    return text === ""
      ? requestFromClipboard(copied.value, terminal)
      : contextFromClipboard(text, copied.value, terminal);
  }

  if (text === "") {
    return err({ code: "no_word" });
  }
  return ok({ kind: "word", input: { text, ...(context && { context: context.join(" ") }) } });
}
