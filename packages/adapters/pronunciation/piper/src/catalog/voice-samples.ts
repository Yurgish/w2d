import { nameSpeakers } from "#voices/name-speakers.ts";
import type { VoiceSpeaker } from "#voices/voice.types.ts";
import type { VoiceKeyParts } from "#voices/voice-key-parts.types.ts";
import { SampleList } from "./sample-list.schema.ts";

/** The samples are of the newest version of a voice, so ours can sound a little different. */
export const SAMPLES_PAGE = "https://rhasspy.github.io/piper-samples/";

/** The voices of the site; voices that are not Piper's own, like GLaDOS, are not there. */
export async function listSamples(userAgent: string, fetchFn: typeof fetch): Promise<SampleList> {
  try {
    const response = await fetchFn(`${SAMPLES_PAGE}voices.json`, {
      headers: { "User-Agent": userAgent },
    });
    const list = response.ok ? SampleList.safeParse(await response.json()) : undefined;
    return list?.success ? list.data : {};
  } catch {
    return {};
  }
}

/** Without the list of the site, no voice has samples. */
export function speakersOnSite(
  samples: SampleList,
  key: string,
  parts: VoiceKeyParts,
): VoiceSpeaker[] | undefined {
  const voice = samples[key];
  if (voice === undefined) {
    return undefined;
  }
  const { language, region, name, quality } = parts;
  const folder = `${SAMPLES_PAGE}samples/${language}/${language}_${region}/${name}/${quality}`;
  return nameSpeakers(voice.num_speakers, voice.speaker_id_map).map((speaker, number) => ({
    name: speaker,
    sample: `${folder}/speaker_${number}.mp3`,
  }));
}
