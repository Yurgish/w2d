import type { VoiceQuality } from "./voice-quality.schema.ts";

/** A Piper voice, converted for the engine by its authors. */
export interface Voice {
  /** As Piper names it, e.g. `en_GB-alba-medium`. */
  readonly key: string;
  /** BCP 47, e.g. `en-GB`. */
  readonly language: string;
  readonly name: string;
  readonly quality: VoiceQuality;
  readonly url: string;
  readonly sha256: string;
  readonly size: number;
  /** The address of its sample on the samples site, if it has one. */
  readonly sample: string | undefined;
}
