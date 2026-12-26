import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { findDoubt } from "#adapters/clipboard/find-doubt.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import { looksLikeList } from "#adapters/word-list/looks-like-list.ts";
import { FROM_INPUT } from "#adapters/word-list/read-list-text.ts";
import { describeDoubt, formatCopied } from "#present/format-clipboard.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { AddRequest } from "./add-request.types.ts";
import { readList } from "./read-list.ts";

type User = Pick<Terminal, "confirm" | "info" | "select" | "warn">;

const LIST = "list";
const ONE_TEXT = "text";

/** The copied text is what to learn: a word, a sentence, or a list. */
export async function requestFromClipboard(
  copied: string,
  user: User,
): Promise<Result<AddRequest, CliError>> {
  user.info(formatCopied(copied));
  const lines = copied.split(/\r?\n/u).filter((line) => line.trim() !== "");
  if (lines.length === 1) {
    const agreed = await askIfDoubtful(privacyDoubts(copied), user);
    return agreed.ok ? oneText(copied) : agreed;
  }

  const choice = await user.select(
    "What is it?",
    [
      { value: LIST, label: `A list: ${lines.length} words or phrases, one on each line` },
      { value: ONE_TEXT, label: "One text that takes several lines" },
    ],
    looksLikeList(lines) ? LIST : ONE_TEXT,
  );
  if (!choice.ok) {
    return choice;
  }
  return choice.value === LIST ? readList(FROM_INPUT, copied) : oneText(copied);
}

/** The copied text is the sentence that `word` was taken from. */
export async function contextFromClipboard(
  word: string,
  copied: string,
  user: User,
): Promise<Result<AddRequest, CliError>> {
  user.info(formatCopied(copied));
  const doubts = privacyDoubts(copied);
  if (!hasWord(copied, word)) {
    doubts.push(`"${word}" is not in this text, at least not in this form`);
  }
  const agreed = await askIfDoubtful(doubts, user);
  return agreed.ok ? ok({ kind: "word", input: { text: word, context: copied } }) : agreed;
}

function oneText(text: string): Result<AddRequest, CliError> {
  return ok({ kind: "word", input: { text } });
}

function privacyDoubts(copied: string): string[] {
  const doubt = findDoubt(copied.trim());
  return doubt ? [describeDoubt(doubt)] : [];
}

async function askIfDoubtful(
  doubts: readonly string[],
  user: User,
): Promise<Result<undefined, CliError>> {
  if (doubts.length === 0) {
    return ok(undefined);
  }
  user.warn(doubts.join("\n"));
  return user.confirm("Send it to the AI?", false);
}

function hasWord(text: string, word: string): boolean {
  return simplify(text).includes(simplify(word));
}

function simplify(text: string): string {
  return text.normalize("NFC").replaceAll(/\s+/gu, " ").toLowerCase();
}
