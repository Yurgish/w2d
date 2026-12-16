import { styleText } from "node:util";
import type { Chosen, MissingReason, Result, WordPronunciation } from "@w2d/core";
import { MISSING, SUBSTITUTED } from "./pronunciation-reasons.ts";

/** What is missing or differs from the settings; empty if everything is as the user wants. */
export function formatPronunciation({ transcription, audio }: WordPronunciation): string[] {
  return [...describe("Transcription", transcription), ...describe("Audio", audio)].map((line) =>
    styleText("dim", line),
  );
}

function describe(name: string, part: Result<Chosen<unknown>, MissingReason>): string[] {
  if (!part.ok) {
    return [`${name}: ${MISSING[part.error]}`];
  }
  const { accent, substitutions } = part.value;
  if (substitutions.length === 0) {
    return [];
  }
  const changes = substitutions.map((change) => SUBSTITUTED[change]).join(", ");
  return [`${name}: ${changes}${accent === null ? "" : ` (${accent})`}`];
}
