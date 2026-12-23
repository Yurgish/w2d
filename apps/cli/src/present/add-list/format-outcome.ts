import { styleText } from "node:util";
import type { AddedWord, LookupInput } from "@w2d/core";
import { describeDiagnosis } from "#present/errors/describe-diagnosis.ts";
import { formatSenses } from "#present/format-senses.ts";
import { LINE_MARKS } from "#present/line-marks.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import type { WordOutcome } from "#shared/list-report.types.ts";

const AUDIO_MARK = "♪";

/** What the marks of the lines mean. */
export function formatLegend(looksUpAudio: boolean): string {
  const meanings: (readonly [mark: string, meaning: string])[] = [
    [LINE_MARKS.done, "added"],
    [LINE_MARKS.skipped, "in deck"],
    [LINE_MARKS.failed, "failed"],
    [LINE_MARKS.question, "will ask later"],
    ...(looksUpAudio ? [[AUDIO_MARK, "has audio"] as const] : []),
  ];
  return meanings
    .map(([mark, meaning]) => `${mark} ${styleText("dim", meaning)}`)
    .join(styleText("dim", " | "));
}

export function formatPostponed({ text }: LookupInput, looksUpAudio: boolean): string {
  const line = `${text}  ${styleText("dim", "a question, it comes after the other words")}`;
  return withMedia(line, looksUpAudio);
}

/** One line about a finished word, or one for each of its notes. */
export function formatOutcome(text: string, outcome: WordOutcome, looksUpAudio: boolean): string {
  if (outcome.kind !== "added") {
    return withMedia(formatNotAdded(text, outcome), looksUpAudio);
  }
  return outcome.notes
    .map((note) => {
      const line = `${note.word}  ${styleText("dim", formatSenses(note.analysis.senses))}`;
      return withMedia(line, looksUpAudio, note);
    })
    .join("\n");
}

function formatNotAdded(text: string, outcome: Exclude<WordOutcome, { kind: "added" }>): string {
  switch (outcome.kind) {
    case "known":
      return `${text}  ${styleText("dim", "already in the deck")}`;
    case "rejected":
      return `${text}  ${formatReason(outcome.error)}`;
    case "left":
      return outcome.error ? `${text}  ${formatReason(outcome.error)}` : text;
  }
}

/** A column before the word, blank when there is no audio, so that all words start in one column. */
function withMedia(line: string, looksUpAudio: boolean, note?: AddedWord): string {
  if (!looksUpAudio) {
    return line;
  }
  return `${note?.pronunciation?.audio.ok ? AUDIO_MARK : " "} ${line}`;
}

/** Short enough for a line of a list; the full text is in `describeDiagnosis`. */
export function formatReason(error: Diagnosis): string {
  switch (error.code) {
    case "cancelled":
    case "unanswered":
      return "No answer to the question";
    case "not_found":
      return "Not found";
    case "wrong_language":
      return "In another language";
    case "unclear":
    case "empty_input":
      return "Not clear what to learn";
    default: {
      const [firstLine = ""] = describeDiagnosis(error).split("\n");
      return firstLine;
    }
  }
}
