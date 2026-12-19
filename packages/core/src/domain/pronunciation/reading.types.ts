import type { Sense } from "#domain/analysis/sense.schema.ts";
import type { Result } from "#domain/shared/result.ts";
import type { Recording } from "./word-entry.types.ts";
import type { Chosen, MissingReason } from "./word-pronunciation.types.ts";

/** What tells one meaning from another. */
export type SenseToPronounce = Pick<
  Sense,
  "partOfSpeech" | "translations" | "definition" | "examples"
>;

/** Meanings of a word that sound the same. */
export interface Reading<S extends SenseToPronounce> {
  readonly senses: readonly S[];
  readonly transcription: Result<Chosen<string>, MissingReason>;
  readonly recording: Result<Chosen<Recording>, MissingReason>;
  /** All transcriptions of this reading, in every accent and style. */
  readonly ownIpas: readonly string[];
  /** Those of the same spelling with another sound. */
  readonly otherIpas: readonly string[];
}
