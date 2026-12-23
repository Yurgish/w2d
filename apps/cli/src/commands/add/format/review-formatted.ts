import type { FormattedList, LookupInput, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import { FROM_INPUT } from "#adapters/word-list/read-list-text.ts";
import { formattedListPath, writeWordList } from "#adapters/word-list/write-word-list.ts";
import {
  asArgument,
  count,
  formatInvented,
  formatPreview,
} from "#present/add-list/format-formatted.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { Reviewed } from "./review-formatted.types.ts";

const ADD = "add";
const SAVE = "save";

/** Shows what the AI made of `source` and asks what to do with it. */
export async function reviewFormatted(
  { words, invented }: FormattedList,
  source: string,
  terminal: Pick<Terminal, "info" | "warn" | "select" | "confirm">,
): Promise<Result<Reviewed, CliError>> {
  if (invented.length > 0) {
    terminal.warn(formatInvented(invented));
  }
  if (words.length === 0) {
    return err({ code: "list_empty" });
  }
  terminal.info(formatPreview(words));

  const saveTo = formattedListPath(source);
  const choice = await terminal.select("What to do with them?", [
    { value: ADD, label: `Add ${count(words.length)}` },
    ...(source === FROM_INPUT
      ? []
      : [{ value: SAVE, label: `Save to ${saveTo} to fix them first` }]),
    { value: "nothing", label: "Nothing" },
  ]);
  if (!choice.ok) {
    return choice;
  }
  if (choice.value === ADD) {
    return ok({ kind: "add", words });
  }
  if (choice.value === SAVE) {
    return save(saveTo, words, terminal);
  }
  return ok({
    kind: "done",
    output: { messages: [{ kind: "info", text: "Nothing was added" }], failed: false },
  });
}

async function save(
  path: string,
  words: readonly LookupInput[],
  terminal: Pick<Terminal, "confirm">,
): Promise<Result<Reviewed, CliError>> {
  let saved = await writeWordList(path, words, { overwrite: false });
  if (!saved.ok && saved.error.code === "list_exists") {
    const replace = await terminal.confirm(`${path} already exists. Replace it?`, false);
    if (!replace.ok) {
      return replace;
    }
    saved = await writeWordList(path, words, { overwrite: true });
  }
  if (!saved.ok) {
    return saved;
  }
  return ok({
    kind: "done",
    output: {
      messages: [
        { kind: "success", text: `Saved ${count(words.length)} to ${path}` },
        { kind: "info", text: `Fix it if you want, then: w2d add --file ${asArgument(path)}` },
      ],
      failed: false,
    },
  });
}
