import type { Pronunciation } from "@w2d/core";
import type { Section } from "#wiktionary/page/section.types.ts";
import { PARTS_OF_SPEECH } from "./parts-of-speech.ts";
import { readSounds } from "./read-sounds.ts";

/** A word of several origins has a pronunciation for each of them. */
export function parsePronunciations(sections: readonly Section[]): Pronunciation[] {
  return sections.flatMap((section, index) => {
    if (!isPronunciation(section)) {
      return [];
    }
    const { transcriptions, recordings } = readSounds(section.content);
    if (transcriptions.length === 0 && recordings.length === 0) {
      return [];
    }
    const following = describedSections(section, sections.slice(index + 1));
    const partsOfSpeech = following.flatMap(({ title }) => PARTS_OF_SPEECH.get(title) ?? []);
    return [{ partsOfSpeech: [...new Set(partsOfSpeech)], transcriptions, recordings }];
  });
}

/** The sections inside this one, or else the next ones with the same parent. */
function describedSections({ level }: Section, following: readonly Section[]): readonly Section[] {
  const inside = takeUntil(following, (next) => next.level <= level);
  return inside.some(({ title }) => PARTS_OF_SPEECH.has(title))
    ? inside
    : takeUntil(
        following,
        (next) => next.level < level || (next.level === level && isPronunciation(next)),
      );
}

function isPronunciation({ title }: Section): boolean {
  return /^Pronunciation(?: \d+)?$/u.test(title);
}

function takeUntil<T>(items: readonly T[], isEnd: (item: T) => boolean): readonly T[] {
  const end = items.findIndex(isEnd);
  return end === -1 ? items : items.slice(0, end);
}
