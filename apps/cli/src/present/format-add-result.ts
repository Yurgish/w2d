import type { AddedWord } from "@w2d/core";
import { formatPronunciation } from "#report/format-pronunciation.ts";
import { formatSummary } from "#report/format-summary.ts";
import { formatWhyHint } from "#report/format-why-hint.ts";
import type { AddedNote, AddWordResult } from "#shared/add-word-result.types.ts";
import type { CommandMessage, CommandOutput } from "./command-output.types.ts";
import { describeError } from "./describe-error.ts";
import { describeFailure } from "./describe-failure.ts";
import { formatSenses } from "./format-senses.ts";

/** With `isLogged`, says how to learn more when the pronunciation is not as wanted. */
export function formatAddResult(result: AddWordResult, isLogged: boolean): CommandOutput {
  if (!result.ok) {
    return describeFailure(describeError(result.error));
  }
  const notes = result.value;
  return {
    messages: notes.map((note) => formatNote(note, notes.length > 1, isLogged)),
    failed: notes.some((note) => !note.ok),
  };
}

function formatNote(note: AddedNote, isOneOfSeveral: boolean, isLogged: boolean): CommandMessage {
  if (note.ok) {
    return { kind: "success", text: formatSavedNote(note.value, isLogged) };
  }
  const { analysis, error } = note.error;
  const reason = describeError(error);
  const text = isOneOfSeveral ? `${formatSenses(analysis.senses)}: ${reason}` : reason;
  return { kind: "error", text };
}

function formatSavedNote(
  { word, analysis, pronunciation, deck, replaced }: AddedWord,
  isLogged: boolean,
): string {
  const transcription = pronunciation?.transcription;
  const ipa = transcription?.ok ? transcription.value.value : undefined;
  const lines = [
    replaced ? `Replaced in ${deck}` : `Added to ${deck}`,
    formatSummary(word, analysis, ipa),
  ];

  const problems = pronunciation ? formatPronunciation(pronunciation) : [];
  lines.push(...problems);
  if (isLogged && problems.length > 0) {
    lines.push(formatWhyHint(analysis.lemma));
  }
  return lines.join("\n");
}
