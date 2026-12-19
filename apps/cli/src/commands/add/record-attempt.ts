import type {
  Analysis,
  Chosen,
  LookupInput,
  MissingReason,
  Result,
  WordPronunciation,
} from "@w2d/core";
import type { Attempt, AttemptSettings } from "#adapters/attempt-log/attempt.schema.ts";
import type { AttemptEvents, AttemptLog } from "#adapters/attempt-log/log.types.ts";
import { watchDeps } from "#adapters/attempt-log/watch-deps.ts";
import type { AddedNote, AddWordResult } from "#shared/add-word-result.types.ts";
import { errorMessage } from "#shared/error-message.ts";
import { addWord } from "./add-word.ts";
import type { AddWordDeps } from "./add-word.types.ts";

/** Adds the word and writes down how it went, whatever the result is. */
export async function recordAttempt(
  input: LookupInput,
  { diagnose, ...deps }: AddWordDeps,
  settings: AttemptSettings,
  log: AttemptLog,
): Promise<AddWordResult> {
  const at = new Date().toISOString();
  const events: AttemptEvents = {
    ai: [],
    questions: [],
    lookups: [],
    downloads: [],
    duplicates: [],
    replaced: [],
  };
  const save = (result: Attempt["result"]) =>
    log.add({ v: 3, at, text: input.text, context: input.context, settings, ...events, result });

  let added: AddWordResult;
  try {
    added = await addWord(input, { ...watchDeps(deps, events), diagnose });
  } catch (error) {
    await save({ status: "failed", error: { code: "unexpected", detail: errorMessage(error) } });
    throw error;
  }
  await save(describeResult(added));
  return added;
}

function describeResult(result: AddWordResult): Attempt["result"] {
  return result.ok
    ? { status: "finished", notes: result.value.map(describeNote) }
    : { status: "failed", error: result.error };
}

function describeNote(note: AddedNote) {
  if (!note.ok) {
    const { analysis, error } = note.error;
    return { status: "failed" as const, translations: translationsOf(analysis), error };
  }
  const { word, analysis, deck, replaced, pronunciation } = note.value;
  return {
    status: replaced ? ("replaced" as const) : ("added" as const),
    word,
    translations: translationsOf(analysis),
    deck,
    pronunciation: pronunciation ? describePronunciation(pronunciation) : null,
  };
}

function translationsOf({ senses }: Analysis) {
  return senses.map(({ translations }) => translations);
}

function describePronunciation({ transcription, audio }: WordPronunciation) {
  return {
    transcription: {
      ...describePart(transcription),
      ...(transcription.ok && { ipa: transcription.value.value }),
    },
    audio: describePart(audio),
  };
}

function describePart(part: Result<Chosen<unknown>, MissingReason>) {
  if (!part.ok) {
    return { missing: part.error };
  }
  const { source, accent, substitutions } = part.value;
  return { source, accent, substitutions };
}
