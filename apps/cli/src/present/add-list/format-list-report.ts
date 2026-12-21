import type { CommandMessage, CommandOutput } from "#present/command-output.types.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { describeDiagnosis } from "#present/errors/describe-diagnosis.ts";
import type { ListedWord, ListReport, WordOutcome } from "#shared/list-report.types.ts";
import { formatReason } from "./format-outcome.ts";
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
  const notes = added.flat();
  const [first] = notes;
  return first
    ? {
        kind: "success",
        text: `${count} to ${first.deck}: ${notes.map(({ word }) => word).join(", ")}`,
      }
    : { kind: "info", text: count };
}

interface Group {
  readonly label: string;
  readonly texts: string[];
  readonly reason: string | undefined;
}

/** A line for each reason why words were not added. */
function formatGroups(words: readonly ListedWord[]): string[] {
  const groups = new Map<string, Group>();
  for (const { text, outcome } of words) {
    if (outcome.kind === "added") {
      continue;
    }
    const { label, reason } = groupOf(outcome);
    const key = `${label}\n${reason}`;
    const group = groups.get(key) ?? { label, reason, texts: [] };
    group.texts.push(text);
    groups.set(key, group);
  }
  return [...groups.values()].map(formatGroup);
}

function groupOf(outcome: Exclude<WordOutcome, { kind: "added" }>): Omit<Group, "texts"> {
  switch (outcome.kind) {
    case "known":
      return { label: "Already in the deck", reason: undefined };
    case "rejected":
      return { label: formatReason(outcome.error), reason: undefined };
    case "left": {
      // The reason of a stop is shown once, in full.
      const { error, stopsList } = outcome;
      return { label: "Left", reason: error && !stopsList ? formatReason(error) : undefined };
    }
  }
}

function formatGroup({ label, texts, reason }: Group): string {
  const more = label === "Left" ? texts.length - MAX_LEFT_WORDS : 0;
  const names =
    more > 0 ? `${texts.slice(0, MAX_LEFT_WORDS).join(", ")}, and ${more} more` : texts.join(", ");
  return `${label} (${texts.length}): ${names}${reason ? `\n  ${reason}` : ""}`;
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
