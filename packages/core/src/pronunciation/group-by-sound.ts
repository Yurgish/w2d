import type { Pronunciation } from "../ports/word-source.port.ts";

/** Syllable breaks, the mark under a glide, and the stress at the start: authors often omit them. */
const OPTIONAL_MARKS = /\.|̯|(?<=^[/[])ˈ/gu;

/** Words of different origin often sound the same: they share a recording or a transcription. */
export function groupBySound(
  pronunciations: readonly Pronunciation[],
  region: string | undefined,
): readonly (readonly Pronunciation[])[] {
  let groups: (readonly Pronunciation[])[] = [];
  for (const pronunciation of pronunciations) {
    const isSame = (group: readonly Pronunciation[]) =>
      group.some((member) => soundTheSame(member, pronunciation, region));
    const merged = [...groups.filter(isSame).flat(), pronunciation];
    const position = groups.findIndex(isSame);
    groups =
      position === -1
        ? [...groups, merged]
        : groups.flatMap((group, index) => {
            if (index === position) {
              return [merged];
            }
            return isSame(group) ? [] : [group];
          });
  }
  return groups;
}

/**
 * Different words can meet in an accent that the user does not hear:
 * both "tear" are /tiə/ for some New Zealanders. So other accents count only if there is no better.
 */
function soundTheSame(a: Pronunciation, b: Pronunciation, region: string | undefined): boolean {
  if (a.recordings.some(({ id }) => b.recordings.some((other) => other.id === id))) {
    return true;
  }
  const heardA = ipasOf(a, region);
  const heardB = ipasOf(b, region);
  return heardA.length > 0 && heardB.length > 0
    ? intersect(heardA, heardB)
    : intersect(ipasOf(a), ipasOf(b));
}

/** With a region: only those that fit it. One without an accent fits all of them. */
function ipasOf({ transcriptions }: Pronunciation, region?: string): string[] {
  return transcriptions
    .filter(({ accent }) => !region || !accent || accent.regions.includes(region))
    .map(({ ipa }) => ipa.replaceAll(OPTIONAL_MARKS, ""));
}

function intersect(a: readonly string[], b: readonly string[]): boolean {
  return a.some((item) => b.includes(item));
}
