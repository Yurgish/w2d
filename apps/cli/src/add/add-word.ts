import { buildNote } from "@w2d/anki";
import type { LookupInput, Result } from "@w2d/core";
import { err, findPronunciation, lemmaLanguage, ok } from "@w2d/core";
import type { CliError } from "../shared/cli-error.types.ts";
import type { AddedWord, AddWordDeps } from "./add-word.types.ts";
import { describeAnkiError } from "./describe-anki-error.ts";
import { resolveAnalysis } from "./resolve-analysis.ts";
import { saveNote } from "./save-note.ts";

export async function addWord(
  typed: LookupInput,
  { profile, noteOptions, llm, pronunciation: deps, terminal, openDeck }: AddWordDeps,
): Promise<Result<AddedWord, CliError>> {
  const deck = await openDeck();
  if (!deck.ok) {
    return err(describeAnkiError(deck.error));
  }

  const resolved = await resolveAnalysis(typed, profile, llm, terminal);
  if (!resolved.ok) {
    return resolved;
  }
  const { analysis, input } = resolved.value;

  const language = lemmaLanguage(analysis, profile.nativeLang, profile);
  const pronunciation = await terminal.withProgress(`Looking up "${analysis.lemma}"`, () =>
    findPronunciation(analysis, language, deps),
  );

  const note = buildNote(analysis, input, profile, noteOptions, pronunciation);
  if (!note.ok) {
    return err({ code: "unclear", message: `No note for "${input.text}"` });
  }

  const saved = await saveNote(deck.value, note.value, analysis, terminal);
  return saved.ok
    ? ok({
        word: note.value.word,
        analysis,
        pronunciation,
        deck: deck.value.name,
        replaced: saved.value === "replaced",
      })
    : saved;
}
