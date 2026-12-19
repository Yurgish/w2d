import { styleText } from "node:util";
import type { Chosen, MissingReason, Result, WordPronunciation } from "@w2d/core";
import { MISSING, SUBSTITUTED } from "#present/pronunciation-reasons.ts";

/** What is missing or differs from the settings; empty if everything is as the user wants. */
export function formatPronunciation({ transcription, audio }: WordPronunciation): string[] {
  const lines: string[] = [];
  const transcriptionProblem = findProblem(transcription);
  if (transcriptionProblem) {
    lines.push(styleText("dim", `Transcription: ${transcriptionProblem}`));
  }
  const audioProblem = findProblem(audio);
  if (audioProblem) {
    lines.push(styleText("dim", `Audio: ${audioProblem}`));
  }
  return lines;
}

function findProblem(part: Result<Chosen<unknown>, MissingReason>): string | undefined {
  if (!part.ok) {
    return MISSING[part.error];
  }
  const { accent, substitutions } = part.value;
  if (substitutions.length === 0) {
    return undefined;
  }
  const changes = substitutions.map((change) => SUBSTITUTED[change]).join(", ");
  return accent === null ? changes : `${changes} (${accent})`;
}
