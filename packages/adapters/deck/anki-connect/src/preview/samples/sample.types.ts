import type { SenseData } from "#senses/sense-data.schema.ts";

/** A note for the preview, without Anki and the AI. */
export interface Sample {
  readonly data: SenseData;
  readonly reading: string;
  /** The sentence where the user met the word. */
  readonly context?: string;
}
