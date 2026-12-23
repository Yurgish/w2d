import type { Voice } from "./voice.types.ts";

/** The samples are of the newest version of a voice, so ours can sound a little different. */
export const SAMPLES_PAGE = "https://rhasspy.github.io/piper-samples/";

export function sampleUrl({ language, name, quality }: Voice): string {
  const [family] = language.split("-");
  return `${SAMPLES_PAGE}samples/${family}/${language.replace("-", "_")}/${name}/${quality}/speaker_0.mp3`;
}
