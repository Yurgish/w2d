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
  /**
   * As the samples site has them, each with a sample; `undefined` for a voice that is not there.
   * The installed voice knows its exact speakers.
   */
  readonly speakers: readonly VoiceSpeaker[] | undefined;
}

export interface VoiceSpeaker {
  /** Its number if the voice gives no name. */
  readonly name: string;
  readonly sample: string;
}
