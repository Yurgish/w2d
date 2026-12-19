import type { Attempt } from "#adapters/attempt-log/attempt.schema.ts";
import { formatSection } from "./format-section.ts";
import { lastSenses } from "./last-senses.ts";

type Lookup = Attempt["lookups"][number];
type Pronunciation = NonNullable<Lookup["entry"]>["pronunciations"][number];

/** What the sources had. */
export function formatSearch({ settings, ai, lookups, downloads }: Attempt): string[] {
  const [first] = lookups;
  if (!first) {
    return [];
  }
  const failed = downloads.flatMap(({ source, id, error }) =>
    error ? [`${source}: could not load ${id}: ${error.message}`] : [],
  );
  const wanted = [first.language, settings.transcription, ...partsOfSpeech(ai)].join(", ");
  return formatSection(`Pronunciation of "${first.lemma}": wanted ${wanted}`, [
    ...lookups.flatMap(formatLookup),
    ...failed,
  ]);
}

/** Those of the last answer: the search uses them to choose between pronunciations. */
function partsOfSpeech(ai: Attempt["ai"]): string[] {
  return [...new Set(lastSenses(ai).map(({ partOfSpeech }) => partOfSpeech))];
}

function formatLookup({ source, entry, error }: Lookup): string[] {
  if (error) {
    return [`${source}: failed: ${error.message}`];
  }
  if (!entry) {
    return [`${source}: no such word`];
  }
  const lines = entry.pronunciations.map(
    (pronunciation) => `${source}: ${formatPronunciation(pronunciation)}`,
  );
  if (!entry.isComplete) {
    lines.push(`${source}: a part of the source did not answer`);
  }
  return lines;
}

function formatPronunciation(pronunciation: Pronunciation): string {
  const { transcriptions, recordings } = pronunciation;
  const withAccent = (text: string, accent: { readonly label: string } | null) =>
    accent ? `${text} (${accent.label})` : text;
  return [
    pronunciation.partsOfSpeech.join(", ") || "any part of speech",
    transcriptions.map(({ ipa, accent }) => withAccent(ipa, accent)).join(", ") ||
      "no transcription",
    recordings.map(({ id, accent }) => withAccent(id, accent)).join(", ") || "no recording",
  ].join("; ");
}
