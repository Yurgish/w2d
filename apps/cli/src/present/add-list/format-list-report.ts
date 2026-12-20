import type { CommandMessage, CommandOutput } from "#present/command-output.types.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { describeDiagnosis } from "#present/errors/describe-diagnosis.ts";
import type { ListedWord, ListReport, WordOutcome } from "#shared/list-report.types.ts";
import { CONTINUE_COMMAND } from "./format-progress.ts";

const MAX_LEFT_WORDS = 10;

/** With `isLogged`, says how to learn why a word was not added. */
export function formatListReport(
  { words, stopped, earlier, fileError }: ListReport,
  isLogged: boolean,
): CommandOutput {
  const left = words.filter(({ outcome }) => outcome.kind === "left").length;
  const isRejected = words.some(({ outcome }) => outcome.kind === "rejected");
  const details = formatGroups(words);
  if (isLogged && (left > 0 || isRejected)) {
    details.push("Details of a word: w2d why <word>");
  }

  const messages = [formatAdded(words)];
  if (details.length > 0) {
    messages.push({ kind: "info", text: details.join("\n") });
  }
  if (stopped) {
    messages.push({ kind: "error", text: describeDiagnosis(stopped) });
  }
  const next = formatNextStep(left, earlier);
  if (fileError) {
    messages.push({ kind: "error", text: describeCliError(fileError) });
  } else if (next) {
    messages.push({ kind: "info", text: next });
  }
  return { messages, failed: left > 0 || isRejected || fileError !== undefined };
}

function formatAdded(words: readonly ListedWord[]): CommandMessage {
  const added = words.flatMap(({ outcome }) => (outcome.kind === "added" ? [outcome.notes] : []));
  const count = `Added ${added.length} of ${words.length}`;
  return added.length > 0
    ? { kind: "success", text: `${count}: ${added.flat().join(", ")}` }
    : { kind: "info", text: count };
}

/** A line for each reason why words were not added. */
function formatGroups(words: readonly ListedWord[]): string[] {
  const groups = new Map<string, string[]>();
  for (const { text, outcome } of words) {
    const label = labelOf(outcome);
    if (label) {
      groups.set(label, [...(groups.get(label) ?? []), text]);
    }
  }
  return [...groups].map(
    ([label, texts]) => `${label} (${texts.length}): ${listTexts(label, texts)}`,
  );
}

const LEFT = "Left";

function labelOf(outcome: WordOutcome): string | undefined {
  switch (outcome.kind) {
    case "added":
      return undefined;
    case "known":
      return "Already in the deck";
    case "left":
      return LEFT;
    case "rejected":
      switch (outcome.error.code) {
        case "not_found":
          return "Not found";
        case "wrong_language":
          return "In another language";
        default:
          return "Not clear what to learn";
      }
  }
}

function listTexts(label: string, texts: readonly string[]): string {
  const more = texts.length - MAX_LEFT_WORDS;
  return label === LEFT && more > 0
    ? `${texts.slice(0, MAX_LEFT_WORDS).join(", ")}, and ${more} more`
    : texts.join(", ");
}

function formatNextStep(left: number, earlier: ListReport["earlier"]): string | undefined {
  if (left > 0) {
    const others = earlier ? `, also ${formatEarlier(earlier)}` : "";
    return `Add the rest${others}: ${CONTINUE_COMMAND}`;
  }
  return earlier && `Still not added: ${formatEarlier(earlier)}. Add them: ${CONTINUE_COMMAND}`;
}

function formatEarlier({ count, since }: NonNullable<ListReport["earlier"]>): string {
  const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(since));
  return `${count} ${count === 1 ? "word" : "words"} from before (since ${day})`;
}
