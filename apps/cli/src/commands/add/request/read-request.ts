import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { CommandDeps } from "#commands/commands.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { AddRequest, RequestFlags } from "./add-request.types.ts";
import { askCardImage } from "./ask-card-image.ts";
import { contextFromClipboard, requestFromClipboard } from "./from-clipboard.ts";
import { contextFromImage, requestFromImage } from "./from-image.ts";
import { readList } from "./read-list.ts";

type Deps = Pick<
  CommandDeps,
  "readClipboard" | "readImageFile" | "readImageText" | "readText" | "terminal"
>;

/** `word` is what stands in the command itself; it can be empty. */
export async function readRequest(
  word: string,
  { clipboard = false, context, file, image, left = false, picture }: RequestFlags,
  deps: Deps,
): Promise<Result<AddRequest, CliError>> {
  if (word !== "" && (left || file !== undefined)) {
    return err({ code: "word_and_list" });
  }
  if (left) {
    return ok({ kind: "left" });
  }
  if (file !== undefined) {
    const list = await deps.readText(file);
    return list.ok ? readList(file, list.value) : list;
  }
  if (clipboard) {
    return readCopied(word, picture, deps);
  }
  if (image !== undefined) {
    const content = await deps.readImageFile(image);
    return content.ok ? readPicture(word, content.value, picture, deps) : content;
  }
  if (word === "") {
    return err({ code: "no_word" });
  }
  return ok({
    kind: "word",
    input: { text: word, ...(context && { context: context.join(" ") }) },
  });
}

async function readCopied(
  word: string,
  picture: boolean | undefined,
  deps: Deps,
): Promise<Result<AddRequest, CliError>> {
  const copied = await deps.readClipboard();
  if (!copied.ok) {
    return copied;
  }
  if (copied.value.kind === "image") {
    return readPicture(word, copied.value.image, picture, deps);
  }
  const { text } = copied.value;
  return word === ""
    ? requestFromClipboard(text, deps.terminal)
    : contextFromClipboard(word, text, deps.terminal);
}

async function readPicture(
  word: string,
  image: Uint8Array,
  picture: boolean | undefined,
  { readImageText, terminal }: Deps,
): Promise<Result<AddRequest, CliError>> {
  const text = await readImageText(image);
  if (!text.ok) {
    return text;
  }
  const request =
    word === ""
      ? await requestFromImage(text.value, terminal)
      : await contextFromImage(word, text.value, terminal);
  // One picture on every card of a list would not help to remember any of them.
  if (!request.ok || request.value.kind !== "word") {
    return request;
  }
  const cardImage = await askCardImage(image, picture, terminal);
  return cardImage.ok ? ok({ ...request.value, image: cardImage.value }) : cardImage;
}
