import type { Result } from "@w2d/core";
import { ok, splitIntoSentences } from "@w2d/core";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import { filledLines } from "#adapters/word-list/filled-lines.ts";
import { looksLikeList } from "#adapters/word-list/looks-like-list.ts";
import { FROM_INPUT } from "#adapters/word-list/read-list-text.ts";
import { formatImageText } from "#present/format-image-text.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { AddRequest } from "./add-request.types.ts";
import { askIfList } from "./ask-if-list.ts";
import { hasWord } from "./has-word.ts";
import { readList } from "./read-list.ts";

type User = Pick<Terminal, "edit" | "info" | "select">;

/** `text` was read in a picture: a sentence of it, or a list, is what to learn. */
export async function requestFromImage(
  text: string,
  user: User,
): Promise<Result<AddRequest, CliError>> {
  user.info(formatImageText(text));
  const lines = filledLines(text);
  if (lines.length > 1 && looksLikeList(lines)) {
    const isList = await askIfList(lines, user);
    if (!isList.ok) {
      return isList;
    }
    if (isList.value) {
      return readList(FROM_INPUT, text);
    }
  }
  const sentence = await askSentence(text, undefined, user);
  return sentence.ok ? ok({ kind: "word", input: { text: sentence.value } }) : sentence;
}

/** `text` was read in a picture: it has the sentence that `word` was taken from. */
export async function contextFromImage(
  word: string,
  text: string,
  user: User,
): Promise<Result<AddRequest, CliError>> {
  user.info(formatImageText(text));
  const context = await askSentence(text, word, user);
  return context.ok ? ok({ kind: "word", input: { text: word, context: context.value } }) : context;
}

/** The user sees the sentence before the AI does, because letters can be read wrong. */
async function askSentence(
  text: string,
  word: string | undefined,
  user: User,
): Promise<Result<string, CliError>> {
  const sentence = await chooseSentence(splitIntoSentences(text), word, user);
  return sentence.ok ? user.edit("Fix it if something was read wrong", sentence.value) : sentence;
}

async function chooseSentence(
  sentences: readonly string[],
  word: string | undefined,
  user: User,
): Promise<Result<string, CliError>> {
  const [only] = sentences;
  if (only !== undefined && sentences.length === 1) {
    return ok(only);
  }
  return user.select(
    "Which sentence do you need?",
    sentences.map((sentence) => ({ value: sentence, label: sentence })),
    word === undefined ? undefined : sentences.find((sentence) => hasWord(sentence, word)),
  );
}
