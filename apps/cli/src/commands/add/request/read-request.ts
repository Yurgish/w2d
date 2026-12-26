import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { CommandDeps } from "#commands/commands.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { AddRequest, RequestFlags } from "./add-request.types.ts";
import { contextFromClipboard, requestFromClipboard } from "./from-clipboard.ts";
import { contextFromImage, requestFromImage } from "./from-image.ts";
import { readList } from "./read-list.ts";

type Deps = Pick<CommandDeps, "readClipboard" | "readImage" | "readText" | "terminal">;

export async function readRequest(
  text: string,
  { clipboard = false, context, file, image, left = false }: RequestFlags,
  { readClipboard, readImage, readText, terminal }: Deps,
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

  if (image !== undefined) {
    const found = await readImage(image);
    if (!found.ok) {
      return found;
    }
    return text === ""
      ? requestFromImage(found.value, terminal)
      : contextFromImage(text, found.value, terminal);
  }

  if (text === "") {
    return err({ code: "no_word" });
  }
  return ok({ kind: "word", input: { text, ...(context && { context: context.join(" ") }) } });
}
