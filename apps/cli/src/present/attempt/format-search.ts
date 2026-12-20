import type { Attempt } from "#adapters/attempt-log/attempt.schema.ts";
import { formatSection } from "./format-section.ts";
import { lastSenses } from "./last-senses.ts";

type Lookup = Attempt["lookups"][number];
type Pronunciation = NonNullable<Lookup["entry"]>["pronunciations"][number];
type Accent = Pronunciation["recordings"][number]["accent"];

/** What the sources had, for each word that was looked up. */
export function formatSearch(attempt: Attempt): string[] {
  const lemmas = new Set(attempt.lookups.map(({ lemma }) => lemma));
  return [...lemmas].flatMap((lemma) => formatLemma(attempt, lemma));
}

function formatLemma({ settings, ai, lookups, downloads }: Attempt, lemma: string): string[] {
  const own = lookups.filter((lookup) => lookup.lemma === lemma);
  const recordings = new Set(own.flatMap(recordingsOf));
  const failed = downloads.flatMap(({ source, id, error }) =>
    error && recordings.has(id) ? [`${source}: could not load ${id}: ${error.message}`] : [],
  );
  const partsOfSpeech = lastSenses(ai, lemma).map(({ partOfSpeech }) => partOfSpeech);
  const languages = own.map(({ language }) => language);
  const wanted = [...new Set([...languages, settings.transcription, ...partsOfSpeech])].join(", ");
  return formatSection(`Pronunciation of "${lemma}": wanted ${wanted}`, [
    ...own.flatMap(formatLookup),
    ...failed,
  ]);
}

function recordingsOf({ entry }: Lookup): string[] {
  return (entry?.pronunciations ?? []).flatMap(({ recordings }) => recordings.map(({ id }) => id));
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
