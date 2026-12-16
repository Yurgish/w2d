import { Analysis } from "@w2d/core";
import type { Attempt } from "../log/attempt.schema.ts";
import { formatSection } from "./format-section.ts";
import { MISSING, SUBSTITUTED } from "./pronunciation-reasons.ts";

type Lookup = Attempt["lookups"][number];
type Pronunciation = NonNullable<Lookup["entry"]>["pronunciations"][number];
type Added = Extract<Attempt["result"], { status: "added" }>;
type PronunciationPart = NonNullable<Added["pronunciation"]>["audio"];

/** What the sources had, and what was taken from it. */
export function formatSearch(attempt: Attempt): string[] {
  const { settings, ai, lookups, downloads, result } = attempt;
  const chosen = result.status === "added" ? result.pronunciation : undefined;
  if (chosen === null) {
    const reason = settings.sources.length === 0 ? "it is turned off" : "this is a whole sentence";
    return [`  Pronunciation: not looked up, ${reason}`];
  }

  const [first] = lookups;
  const failed = downloads.flatMap(({ source, id, error }) =>
    error ? [`${source}: could not load ${id}: ${error.message}`] : [],
  );
  return [
    ...(first
      ? formatSection(
          `Pronunciation of "${first.lemma}": wanted ${[first.language, settings.transcription, ...partsOfSpeech(ai)].join(", ")}`,
          [...lookups.flatMap(formatLookup), ...failed],
        )
      : []),
    ...(chosen
      ? [
          `  Transcription: ${formatPart(chosen.transcription)}${followsRecording(attempt, chosen.transcription) ? ", to match the recording" : ""}`,
          `  Audio: ${formatPart(chosen.audio)}`,
        ]
      : []),
  ];
}

/** The text describes what the user hears, even if there is one in the wanted accent. */
function followsRecording(
  { lookups, downloads }: Attempt,
  transcription: PronunciationPart,
): boolean {
  if ("missing" in transcription || !transcription.substitutions.includes("other_accent")) {
    return false;
  }
  const found = lookups.flatMap(({ entry }) => entry?.pronunciations ?? []);
  const heard = found
    .flatMap(({ recordings }) => recordings)
    .find(({ id }) => id === downloads[0]?.id)?.accent?.regions;
  return found
    .flatMap(({ transcriptions }) => transcriptions)
    .some(
      ({ ipa, accent }) =>
        transcription.ipa?.includes(ipa) &&
        accent?.label === transcription.accent &&
        accent.regions.some((region) => heard?.includes(region)),
    );
}

/** Those of the last answer: the search uses them to choose between pronunciations. */
function partsOfSpeech(ai: Attempt["ai"]): string[] {
  const parsed = Analysis.safeParse(ai.at(-1)?.answer);
  return parsed.success
    ? [...new Set(parsed.data.senses.map(({ partOfSpeech }) => partOfSpeech))]
    : [];
}

function formatLookup({ source, entry, error }: Lookup): string[] {
  if (error) {
    return [`${source}: failed: ${error.message}`];
  }
  if (!entry) {
    return [`${source}: no such word`];
  }
  return [
    ...entry.pronunciations.map(
      (pronunciation) => `${source}: ${formatPronunciation(pronunciation)}`,
    ),
    ...(entry.isComplete ? [] : [`${source}: a part of the source did not answer`]),
  ];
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

function formatPart(part: PronunciationPart): string {
  if ("missing" in part) {
    return MISSING[part.missing];
  }
  const { ipa, source, accent, substitutions } = part;
  const details = [source, accent, ...substitutions.map((change) => SUBSTITUTED[change])];
  return [ipa, `from ${details.filter(Boolean).join(", ")}`].filter(Boolean).join(" ");
}
