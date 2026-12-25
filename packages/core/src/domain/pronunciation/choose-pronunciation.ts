import { err, ok } from "#domain/shared/result.ts";
import type {
  PronunciationChoice,
  PronunciationWish,
  SourceAnswer,
} from "./choose-pronunciation.types.ts";
import type { TranscriptionStyle } from "./transcription-style.schema.ts";
import type { Accent, Pronunciation, Transcription } from "./word-entry.types.ts";
import type { MissingReason, Substitution } from "./word-pronunciation.types.ts";

type Candidate<T> = T & { readonly accent: Accent | null; readonly source: string };

/** `answers` go in the order of priority, and all their pronunciations sound the same. */
export function choosePronunciation(
  answers: readonly SourceAnswer[],
  { region, style }: PronunciationWish,
): PronunciationChoice {
  const collect = <T>(pick: (pronunciation: Pronunciation) => readonly T[]) =>
    answers.flatMap(({ source, entry }) =>
      entry.pronunciations.flatMap(pick).map((item) => ({ ...item, source })),
    );
  const wanted = region === undefined ? [] : [region];
  const isComplete = answers.every(({ entry }) => entry.isComplete);
  const missing = err<MissingReason>(isComplete ? "not_found" : "source_failed");

  const recordings = collect((pronunciation) => pronunciation.recordings);
  // A person in another accent is better than a voice program in the wanted one.
  const spoken = recordings.filter(({ synthetic }) => !synthetic);
  const [recording] = closestAccent(spoken.length > 0 ? spoken : recordings, wanted);
  // The text must describe what the user hears.
  const heard = recording?.accent?.regions.length ? recording.accent.regions : wanted;
  const candidates = collect((pronunciation) => pronunciation.transcriptions);
  const closest = closestAccent(candidates, heard);
  // One without an accent fits all of them, e.g. "light" is /laɪt/, and only its details differ.
  const withGeneral = [...closest, ...candidates.filter(({ accent }) => accent === null)];
  const styled = writeInStyle(closest, style) ?? writeInStyle(withGeneral, style);
  const transcription = withGeneral.find(({ ipa }) => ipa === styled) ?? closest[0];

  return {
    recording: recording
      ? ok({
          value: { id: recording.id, accent: recording.accent, synthetic: recording.synthetic },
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
