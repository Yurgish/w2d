import { styleText } from "node:util";
import type { Chosen, MissingReason, Result, Substitution, WordPronunciation } from "@w2d/core";

const MISSING: Readonly<Record<MissingReason, string>> = {
  not_found: "not found",
  ambiguous: "skipped, the word has several pronunciations",
  source_failed: "skipped, the source did not answer",
};

const SUBSTITUTED: Readonly<Record<Substitution, string>> = {
  other_accent: "another accent",
  other_transcription: "another style",
};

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
