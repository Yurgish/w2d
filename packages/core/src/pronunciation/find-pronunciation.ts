import type { Analysis } from "../analysis/analysis.schema.ts";
import type { WordSource } from "../ports/word-source.port.ts";
import { err, ok } from "../shared/result.ts";
import { choosePronunciation } from "./choose-pronunciation.ts";
import type { PronunciationChoice, SourceAnswer } from "./choose-pronunciation.types.ts";
import type { FindPronunciationDeps } from "./find-pronunciation.types.ts";
import type { WordPronunciation } from "./word-pronunciation.types.ts";

/**
 * Asks the sources one by one until one has everything that is wanted.
 * Returns `undefined` if there is nothing to look for: no dictionary has whole sentences.
 * `language` with a region, e.g. `en-GB`, also chooses the accent.
 */
export async function findPronunciation(
  { lemma, entryType, senses }: Analysis,
  language: string,
  { sources, style }: FindPronunciationDeps,
): Promise<WordPronunciation | undefined> {
  if (sources.length === 0 || entryType === "sentence" || entryType === "proverb") {
    return undefined;
  }

  const wish = {
    partsOfSpeech: senses.map((sense) => sense.partOfSpeech),
    region: new Intl.Locale(language).maximize().region,
    style,
  };
  const answers: SourceAnswer[] = [];
  let choice = choosePronunciation(answers, wish);
  for (const source of sources) {
    const found = await source.findWord({ lemma, language });
    const entry = found.ok ? found.value : { pronunciations: [], isComplete: false };
    if (entry) {
      answers.push({ source: source.name, entry });
      choice = choosePronunciation(answers, wish);
    }
    if (isSettled(choice)) {
      break;
    }
  }

  return { transcription: choice.transcription, audio: await loadAudio(choice, sources) };
}

function isSettled({ transcription, recording }: PronunciationChoice): boolean {
  return [transcription, recording].every((part) =>
    part.ok ? part.value.substitutions.length === 0 : part.error === "ambiguous",
  );
}

async function loadAudio(
  { recording }: PronunciationChoice,
  sources: readonly WordSource[],
): Promise<WordPronunciation["audio"]> {
  if (!recording.ok) {
    return recording;
  }
  const source = sources.find(({ name }) => name === recording.value.source);
  const loaded = await source?.loadRecording(recording.value.value);
  return loaded?.ok ? ok({ ...recording.value, value: loaded.value }) : err("source_failed");
}
