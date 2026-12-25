import type { VoiceKeyParts } from "./voice-key-parts.types.ts";
import { VoiceQuality } from "./voice-quality.schema.ts";

const KEY = /^([a-z]{2,3})_([A-Z]{2})-(.+)-([a-z_]+)$/;

/** `en_GB-alba-medium`; `undefined` for a name of another shape. */
export function parseVoiceKey(key: string): VoiceKeyParts | undefined {
  const [, language, region, name, qualityName] = KEY.exec(key) ?? [];
  const quality = VoiceQuality.safeParse(qualityName).data;
  return language && region && name && quality ? { language, region, name, quality } : undefined;
}
