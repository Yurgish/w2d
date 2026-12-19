import type { AddedWord } from "@w2d/core";
import type { CommandMessage, CommandOutput } from "#present/command-output.types.ts";
import { describeDiagnosis } from "#present/errors/describe-diagnosis.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";
import { formatSenses } from "#present/format-senses.ts";
import type { AddedNote, AddWordResult } from "#shared/add-word-result.types.ts";
import { formatPronunciation } from "./format-pronunciation.ts";
import { formatSummary } from "./format-summary.ts";
import { formatWhyHint } from "./format-why-hint.ts";

/** With `isLogged`, says how to learn more when the pronunciation is not as wanted. */
export function formatAddResult(result: AddWordResult, isLogged: boolean): CommandOutput {
  if (!result.ok) {
    return describeFailure(describeDiagnosis(result.error));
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
  const reason = describeDiagnosis(error);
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
