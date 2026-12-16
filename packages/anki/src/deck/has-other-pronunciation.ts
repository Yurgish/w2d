import type { ExistingNote } from "./open-deck.types.ts";

const IPA = /\/[^/]+\/|\[[^\]]+\]/gu;

/** True only if the note says how its word sounds, and the new word certainly sounds different. */
export function hasOtherPronunciation(
  { fields }: Pick<ExistingNote, "fields">,
  {
    ownIpas,
    otherIpas,
  }: { readonly ownIpas: readonly string[]; readonly otherIpas: readonly string[] },
): boolean {
  const written = (fields.Reading ?? "").match(IPA) ?? [];
  return (
    written.some((ipa) => otherIpas.includes(ipa)) && !written.some((ipa) => ownIpas.includes(ipa))
  );
}
