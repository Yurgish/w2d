import type { MissingReason, Substitution } from "@w2d/core";

export const MISSING: Readonly<Record<MissingReason, string>> = {
  not_found: "not found",
  ambiguous: "skipped, the word has several pronunciations",
  source_failed: "skipped, the source did not answer",
};

export const SUBSTITUTED: Readonly<Record<Substitution, string>> = {
  other_accent: "another accent",
  other_transcription: "another style",
};
