import type { Chosen, LookupInput, MissingReason, Result, WordPronunciation } from "@w2d/core";
import { addWord } from "../add/add-word.ts";
import type { AddedWord, AddWordDeps } from "../add/add-word.types.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import type { Attempt, AttemptSettings } from "./attempt.schema.ts";
import type { AttemptEvents, AttemptLog } from "./log.types.ts";
import { watchDeps } from "./watch-deps.ts";

/** Adds the word and writes down how it went, whatever the result is. */
export async function recordAttempt(
  input: LookupInput,
  deps: AddWordDeps,
  settings: AttemptSettings,
  log: AttemptLog,
): Promise<Result<AddedWord, CliError>> {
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
    log.add({ v: 1, at, text: input.text, context: input.context, settings, ...events, result });

  let added: Result<AddedWord, CliError>;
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

function describeResult(result: Result<AddedWord, CliError>): Attempt["result"] {
  if (!result.ok) {
    return { status: "failed", ...result.error };
  }
  const { word, deck, pronunciation } = result.value;
  return {
    status: "added",
    word,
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
