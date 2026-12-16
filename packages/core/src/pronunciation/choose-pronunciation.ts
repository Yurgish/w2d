import type { Accent, Pronunciation, Transcription } from "../ports/word-source.port.ts";
import { err, ok } from "../shared/result.ts";
import type {
  PronunciationChoice,
  PronunciationWish,
  SourceAnswer,
} from "./choose-pronunciation.types.ts";
import type { TranscriptionStyle } from "./transcription-style.schema.ts";
import type { MissingReason, Substitution } from "./word-pronunciation.types.ts";

/** Syllable breaks, the mark under a glide, and the stress at the start: authors often omit them. */
const OPTIONAL_MARKS = /\.|\u032F|(?<=^[/[])ˈ/gu;

type Candidate<T> = T & { readonly accent: Accent | null; readonly source: string };

/** `answers` go in the order of priority. */
export function choosePronunciation(
  answers: readonly SourceAnswer[],
  { partsOfSpeech, region, style }: PronunciationWish,
): PronunciationChoice {
  const fitting = answers.map(({ source, entry }) => ({
    source,
    pronunciations: fitPartOfSpeech(entry.pronunciations, partsOfSpeech),
  }));
  if (fitting.some(({ pronunciations }) => !soundTheSame(pronunciations))) {
    return { transcription: err("ambiguous"), recording: err("ambiguous") };
  }

  const collect = <T>(pick: (pronunciation: Pronunciation) => readonly T[]) =>
    fitting.flatMap(({ source, pronunciations }) =>
      pronunciations.flatMap(pick).map((item) => ({ ...item, source })),
    );
  const wanted = region === undefined ? [] : [region];
  const isComplete = answers.every(({ entry }) => entry.isComplete);
  const missing = err<MissingReason>(isComplete ? "not_found" : "source_failed");

  const [recording] = closestAccent(
    collect((pronunciation) => pronunciation.recordings),
    wanted,
  );
  // The text must describe what the user hears.
  const heard = recording?.accent?.regions.length ? recording.accent.regions : wanted;
  const transcriptions = closestAccent(
    collect((pronunciation) => pronunciation.transcriptions),
    heard,
  );
  const [transcription] = transcriptions;
  const styled = writeInStyle(transcriptions, style);

  return {
    recording: recording
      ? ok({
          value: { id: recording.id, accent: recording.accent },
          source: recording.source,
          accent: recording.accent?.label ?? null,
          substitutions: accentSubstitution(recording.accent, wanted),
        })
      : missing,
    transcription: transcription
      ? ok({
          value: styled ?? transcription.ipa,
          source: transcription.source,
          accent: transcription.accent?.label ?? null,
          substitutions: [
            ...accentSubstitution(transcription.accent, wanted),
            ...(styled ? [] : ["other_transcription" as const]),
          ],
        })
      : missing,
  };
}

/** All of them if none fits: e.g. for a phrasal verb sources disagree about the part of speech. */
function fitPartOfSpeech(
  pronunciations: readonly Pronunciation[],
  wanted: PronunciationWish["partsOfSpeech"],
): readonly Pronunciation[] {
  const fitting = pronunciations.filter(({ partsOfSpeech }) =>
    partsOfSpeech.some((part) => wanted.includes(part)),
  );
  return fitting.length > 0 ? fitting : pronunciations;
}

/** Words of different origin often sound the same, then any of them fits. */
function soundTheSame([first, ...others]: readonly Pronunciation[]): boolean {
  if (first === undefined) {
    return true;
  }
  const sounds = (pronunciation: Pronunciation) => [
    ...pronunciation.transcriptions.map(({ ipa }) => ipa.replaceAll(OPTIONAL_MARKS, "")),
    ...pronunciation.recordings.map(({ id }) => id),
  ];
  const known = new Set(sounds(first));
  return others.every((other) => sounds(other).some((sound) => known.has(sound)));
}

/** The best candidate and those with the same accent from the same source. */
function closestAccent<T>(
  candidates: readonly Candidate<T>[],
  regions: readonly string[],
): readonly Candidate<T>[] {
  const distance = ({ accent }: Candidate<T>) => {
    if (accent === null) {
      return 1;
    }
    return hasRegion(accent, regions) ? 0 : 2;
  };
  const [best, ...others] = candidates.toSorted((a, b) => distance(a) - distance(b));
  if (best === undefined) {
    return [];
  }
  return [
    best,
    ...others.filter(
      ({ accent, source }) => accent?.label === best.accent?.label && source === best.source,
    ),
  ];
}

function accentSubstitution(accent: Accent | null, wanted: readonly string[]): Substitution[] {
  return accent === null || hasRegion(accent, wanted) ? [] : ["other_accent"];
}

function hasRegion(accent: Accent, regions: readonly string[]): boolean {
  return accent.regions.some((region) => regions.includes(region));
}

/** Returns `undefined` if there is nothing in this style. */
function writeInStyle(
  transcriptions: readonly Transcription[],
  style: TranscriptionStyle,
): string | undefined {
  const simple = transcriptions.find(({ ipa }) => ipa.startsWith("/"))?.ipa;
  const detailed = transcriptions.find(({ ipa }) => ipa.startsWith("["))?.ipa;
  const texts = { simple, detailed, both: simple && detailed && `${simple} ${detailed}` };
  return texts[style];
}
