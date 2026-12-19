import type { ExistingNote } from "./deck-entry.types.ts";

/** True only if the note says how its word sounds, and the new word certainly sounds different. */
export function hasOtherPronunciation(
  { transcriptions }: Pick<ExistingNote, "transcriptions">,
  {
    ownIpas,
    otherIpas,
  }: { readonly ownIpas: readonly string[]; readonly otherIpas: readonly string[] },
): boolean {
  return (
    transcriptions.some((ipa) => otherIpas.includes(ipa)) &&
    !transcriptions.some((ipa) => ownIpas.includes(ipa))
  );
}
