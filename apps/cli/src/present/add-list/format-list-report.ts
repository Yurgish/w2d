import type { WordPronunciation } from "@w2d/core";
import type { CommandMessage, CommandOutput } from "#present/command-output.types.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { describeDiagnosis } from "#present/errors/describe-diagnosis.ts";
import { MISSING } from "#present/pronunciation-reasons.ts";
import type { ListedWord, ListReport, WordOutcome } from "#shared/list-report.types.ts";
import { formatReason } from "./format-outcome.ts";
import { CONTINUE_COMMAND } from "./format-progress.ts";

const MAX_LEFT_WORDS = 10;
const KNOWN = "Already in the deck";
const NO_AUDIO = "No audio";

/**
 * With `isLogged`, says how to learn why a word was not added or has no audio.
 * With `suggestsVoice`, tells how to give audio to words that nobody recorded.
 */
export function formatListReport(
  { words, stopped, earlier, fileError }: ListReport,
  isLogged: boolean,
  suggestsVoice = false,
): CommandOutput {
  const left = words.filter(({ outcome }) => outcome.kind === "left").length;
  const isRejected = words.some(({ outcome }) => outcome.kind === "rejected");
  const groups = collectGroups(words);
  const details = groups.map(formatGroup);
  if (isLogged && groups.some(({ label }) => label !== KNOWN)) {
    details.push("Details of a word: w2d why <word>");
  }
  if (suggestsVoice && groups.some(({ label }) => label === NO_AUDIO)) {
    details.push("A generated voice for words without a recording: w2d config piper");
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
  const added = words.filter(({ outcome }) => outcome.kind === "added");
  const count = `Added ${added.length} of ${words.length}`;
  const notes = addedNotes(words);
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

/** A group for each reason why words were not added, then for each part of a note that is missing. */
function collectGroups(words: readonly ListedWord[]): Group[] {
  const groups = new Map<string, Group>();
  const addTo = ({ label, reason }: Omit<Group, "texts">, text: string) => {
    const key = `${label}\n${reason}`;
    const group = groups.get(key) ?? { label, reason, texts: [] };
    if (!group.texts.includes(text)) {
      group.texts.push(text);
    }
    groups.set(key, group);
  };
  for (const { text, outcome } of words) {
    if (outcome.kind !== "added") {
      addTo(groupOf(outcome), text);
    }
  }
  for (const { word, pronunciation } of addedNotes(words)) {
    for (const part of missingParts(pronunciation)) {
      addTo(part, word);
    }
  }
  return [...groups.values()];
}

function addedNotes(words: readonly ListedWord[]) {
  return words.flatMap(({ outcome }) => (outcome.kind === "added" ? outcome.notes : []));
}

/** Nothing when the pronunciation was not looked up. */
function missingParts(pronunciation: WordPronunciation | undefined): Omit<Group, "texts">[] {
  if (!pronunciation) {
    return [];
  }
  const parts = [
    { label: NO_AUDIO, part: pronunciation.audio },
    { label: "No transcription", part: pronunciation.transcription },
  ];
  return parts.flatMap(({ label, part }) =>
    part.ok ? [] : [{ label, reason: MISSING[part.error] }],
  );
}

function groupOf(outcome: Exclude<WordOutcome, { kind: "added" }>): Omit<Group, "texts"> {
  switch (outcome.kind) {
    case "known":
      return { label: KNOWN, reason: undefined };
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
