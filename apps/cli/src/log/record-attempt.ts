import type { Chosen, LookupInput, MissingReason, Result, WordPronunciation } from "@w2d/core";
import { addWord } from "../add/add-word.ts";
import type { AddedNote, AddWordDeps, AddWordResult } from "../add/add-word.types.ts";
import type { Attempt, AttemptSettings } from "./attempt.schema.ts";
import type { AttemptEvents, AttemptLog } from "./log.types.ts";
import { watchDeps } from "./watch-deps.ts";

/** Adds the word and writes down how it went, whatever the result is. */
export async function recordAttempt(
  input: LookupInput,
  deps: AddWordDeps,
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
    log.add({ v: 2, at, text: input.text, context: input.context, settings, ...events, result });

  let added: AddWordResult;
  try {
    added = await addWord(input, watchDeps(deps, events));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await save({ status: "failed", code: "unexpected", message });
    throw error;
  }
  await save(describeResult(added));
  return added;
}

function describeResult(result: AddWordResult): Attempt["result"] {
  return result.ok
    ? { status: "finished", notes: result.value.map(describeNote) }
    : { status: "failed", ...result.error };
}

function describeNote(note: AddedNote) {
  if (!note.ok) {
    return { status: "failed" as const, ...note.error };
  }
  const { word, analysis, deck, replaced, pronunciation } = note.value;
  return {
    status: replaced ? ("replaced" as const) : ("added" as const),
    word,
    translations: analysis.senses.map(({ translations }) => translations),
    deck,
    pronunciation: pronunciation ? describePronunciation(pronunciation) : null,
  };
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
