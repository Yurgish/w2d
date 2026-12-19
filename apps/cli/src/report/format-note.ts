import type { Attempt } from "#adapters/attempt-log/attempt.schema.ts";
import { MISSING, SUBSTITUTED } from "./pronunciation-reasons.ts";

type Note = Extract<Attempt["result"], { status: "finished" }>["notes"][number];
type SavedNote = Exclude<Note, { status: "failed" }>;
type PronunciationPart = NonNullable<SavedNote["pronunciation"]>["audio"];

/** Which pronunciation the note has, and why. */
export function formatNote(attempt: Attempt, note: SavedNote): string[] {
  const { settings } = attempt;
  if (note.pronunciation === null) {
    const reason = settings.sources.length === 0 ? "it is turned off" : "this is a whole sentence";
    return [`  Pronunciation: not looked up, ${reason}`];
  }
  const { transcription, audio } = note.pronunciation;
  const reason = followsRecording(attempt, transcription) ? ", to match the recording" : "";
  return [
    `  Transcription: ${formatPart(transcription)}${reason}`,
    `  Audio: ${formatPart(audio)}`,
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
  const heard = new Set(
    found
      .flatMap(({ recordings }) => recordings)
      .filter(({ id }) => downloads.some((file) => file.id === id))
      .flatMap(({ accent }) => accent?.regions ?? []),
  );
  return found
    .flatMap(({ transcriptions }) => transcriptions)
    .some(
      ({ ipa, accent }) =>
        transcription.ipa?.includes(ipa) &&
        accent?.label === transcription.accent &&
        accent.regions.some((region) => heard.has(region)),
    );
}

function formatPart(part: PronunciationPart): string {
  if ("missing" in part) {
    return MISSING[part.missing];
  }
  const { ipa, source, accent, substitutions } = part;
  const details = [source, accent, ...substitutions.map((change) => SUBSTITUTED[change])];
  return [ipa, `from ${details.filter(Boolean).join(", ")}`].filter(Boolean).join(" ");
}
