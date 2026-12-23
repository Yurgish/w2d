import type { VoiceKeyParts } from "#voices/voice-key-parts.types.ts";
import { SampleList } from "./sample-list.schema.ts";

/** The samples are of the newest version of a voice, so ours can sound a little different. */
export const SAMPLES_PAGE = "https://rhasspy.github.io/piper-samples/";

/** Voices that are not Piper's own, like GLaDOS, have no sample. Without the list, none has. */
export async function listSamples(
  userAgent: string,
  fetchFn: typeof fetch,
): Promise<ReadonlySet<string>> {
  try {
    const response = await fetchFn(`${SAMPLES_PAGE}voices.json`, {
      headers: { "User-Agent": userAgent },
    });
    const list = response.ok ? SampleList.safeParse(await response.json()) : undefined;
    return new Set(list?.success ? Object.keys(list.data) : []);
  } catch {
    return new Set();
  }
}

export function sampleUrl({ language, region, name, quality }: VoiceKeyParts): string {
  return `${SAMPLES_PAGE}samples/${language}/${language}_${region}/${name}/${quality}/speaker_0.mp3`;
}
