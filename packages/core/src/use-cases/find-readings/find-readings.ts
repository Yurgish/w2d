import { choosePronunciation } from "#domain/pronunciation/choose-pronunciation.ts";
import type {
  PronunciationChoice,
  PronunciationWish,
  SourceAnswer,
} from "#domain/pronunciation/choose-pronunciation.types.ts";
import { groupBySound } from "#domain/pronunciation/group-by-sound.ts";
import type { Reading, SenseToPronounce } from "#domain/pronunciation/reading.types.ts";
import type { Pronunciation } from "#domain/pronunciation/word-entry.types.ts";
import { err } from "#domain/shared/result.ts";
import type { FindReadingsDeps, WordToPronounce } from "./find-readings.types.ts";
import { matchSenses } from "./match-senses.ts";

const AMBIGUOUS: PronunciationChoice = {
  transcription: err("ambiguous"),
  recording: err("ambiguous"),
};

/**
 * Meanings that sound different go to different readings: "bow" has two.
 * Asks the sources one by one until one has everything that is wanted.
 * Returns `undefined` if there is nothing to look for: no dictionary has whole sentences.
 * `language` with a region, e.g. `en-GB`, also chooses the accent.
 */
export async function findReadings<S extends SenseToPronounce>(
  { lemma, entryType, senses }: WordToPronounce<S>,
  language: string,
  { sources, style, matcher }: FindReadingsDeps,
): Promise<readonly Reading<S>[] | undefined> {
  if (sources.length === 0 || entryType === "sentence" || entryType === "proverb") {
    return undefined;
  }

  const wish = { region: new Intl.Locale(language).maximize().region, style };
  const answers: SourceAnswer[] = [];
  const all: Pronunciation[] = [];
  let isAmbiguous = false;
  for (const source of sources) {
    const found = await source.findWord({ lemma, language });
    const entry = found.ok ? found.value : { pronunciations: [], isComplete: false };
    if (entry) {
      const pronunciations = fitPartsOfSpeech(entry.pronunciations, senses);
      all.push(...entry.pronunciations);
      answers.push({ source: source.name, entry: { ...entry, pronunciations } });
      isAmbiguous = groupBySound(pronunciations, wish.region).length > 1;
    }
    if (isAmbiguous || isSettled(choosePronunciation(answers, wish))) {
      break;
    }
  }

  const fitting = answers.flatMap(({ entry }) => entry.pronunciations);
  if (!isAmbiguous) {
    return [toReading(senses, fitting, all, choosePronunciation(answers, wish))];
  }
  // A voice program cannot be told which of the readings to say.
  const variants = groupBySound(fitting.filter(isSaidByPerson), wish.region);
  const matches = await matchSenses({ lemma, language }, senses, variants, matcher);
  return matches
    ? splitSenses(senses, matches).map(([index, own]) => {
        const variant = variants[index] ?? [];
        return toReading(own, variant, all, chooseAmong(variant, answers, wish));
      })
    : [{ senses, ...AMBIGUOUS, ownIpas: [], otherIpas: [] }];
}

/** All of them if none fits: e.g. for a phrasal verb sources disagree about the part of speech. */
function fitPartsOfSpeech(
  pronunciations: readonly Pronunciation[],
  senses: readonly SenseToPronounce[],
): readonly Pronunciation[] {
  const fitting = pronunciations.filter(({ partsOfSpeech }) =>
    senses.some(({ partOfSpeech }) => partsOfSpeech.includes(partOfSpeech)),
  );
  return fitting.length > 0 ? fitting : pronunciations;
}

function isSaidByPerson({ transcriptions, recordings }: Pronunciation): boolean {
  return transcriptions.length > 0 || recordings.some(({ synthetic }) => !synthetic);
}

function isSettled({ transcription, recording }: PronunciationChoice): boolean {
  return [transcription, recording].every(
    (part) => part.ok && part.value.substitutions.length === 0,
  );
}

/** By the variant, in the order of their first senses. */
function splitSenses<S>(senses: readonly S[], matches: readonly number[]): [number, S[]][] {
  return [...new Set(matches)].map((variant) => [
    variant,
    senses.filter((_, index) => matches[index] === variant),
  ]);
}

function chooseAmong(
  variant: readonly Pronunciation[],
  answers: readonly SourceAnswer[],
  wish: PronunciationWish,
): PronunciationChoice {
  const ofVariant = answers.map(({ source, entry }) => {
    const pronunciations = entry.pronunciations.filter((item) => variant.includes(item));
    return { source, entry: { ...entry, pronunciations } };
  });
  return choosePronunciation(ofVariant, wish);
}

function toReading<S extends SenseToPronounce>(
  senses: readonly S[],
  own: readonly Pronunciation[],
  all: readonly Pronunciation[],
  choice: PronunciationChoice,
): Reading<S> {
  const ownIpas = ipasOf(own);
  return {
    senses,
    ...choice,
    ownIpas,
    otherIpas: ipasOf(all).filter((ipa) => !ownIpas.includes(ipa)),
  };
}

function ipasOf(pronunciations: readonly Pronunciation[]): string[] {
  const ipas = pronunciations.flatMap(({ transcriptions }) => transcriptions);
  return [...new Set(ipas.map(({ ipa }) => ipa))];
}
