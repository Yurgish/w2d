import type { Attempt } from "#adapters/attempt-log/attempt.schema.ts";
import { formatSection } from "./format-section.ts";
import { lastSenses } from "./last-senses.ts";

type Lookup = Attempt["lookups"][number];
type Pronunciation = NonNullable<Lookup["entry"]>["pronunciations"][number];
type Accent = Pronunciation["recordings"][number]["accent"];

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
  const lines = entry.pronunciations.map((found) => `${source}: ${formatFound(found)}`);
  if (!entry.isComplete) {
    lines.push(`${source}: a part of the source did not answer`);
  }
  return lines;
}

function formatFound({ partsOfSpeech, transcriptions, recordings }: Pronunciation): string {
  const ipas = transcriptions.map(({ ipa, accent }) => withAccent(ipa, accent));
  const files = recordings.map(({ id, accent }) => withAccent(id, accent));
  return [
    partsOfSpeech.join(", ") || "any part of speech",
    ipas.join(", ") || "no transcription",
    files.join(", ") || "no recording",
  ].join("; ");
}

function withAccent(text: string, accent: Accent): string {
  return accent ? `${text} (${accent.label})` : text;
}
