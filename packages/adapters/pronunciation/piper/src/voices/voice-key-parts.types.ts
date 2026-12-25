import type { VoiceQuality } from "./voice-quality.schema.ts";

export interface VoiceKeyParts {
  readonly language: string;
  readonly region: string;
  readonly name: string;
  readonly quality: VoiceQuality;
}
