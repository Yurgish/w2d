import type { LookupInput, Step } from "@w2d/core";
import { addWord as addToDeck, err, ok } from "@w2d/core";
import type { AddedNote, AddWordResult } from "#shared/add-word-result.types.ts";
import { terminalChoice } from "#terminal/terminal-choice.ts";
import type { AddWordDeps } from "./add-word.types.ts";
import { diagnoseAttempt } from "./diagnose-attempt.ts";
import { diagnoseNote } from "./diagnose-note.ts";

/** Adds one note for each pronunciation that the user wants, and finds out why some failed. */
export async function addWord(
  typed: LookupInput,
  { terminal, diagnose, ...deps }: AddWordDeps,
): Promise<AddWordResult> {
  const result = await addToDeck(typed, {
    ...deps,
    user: terminalChoice(terminal),
    progress: (step, task) => terminal.withProgress(describeStep(step), task),
  });
  if (!result.ok) {
    return err(await diagnoseAttempt(result.error, deps.profile.learningLangs, diagnose));
  }
  return ok(
    result.value.map((note): AddedNote => {
      if (note.ok) {
        return note;
      }
      const { analysis, error } = note.error;
      return err({ analysis, error: diagnoseNote(error, diagnose) });
    }),
  );
}

function describeStep(step: Step): string {
  return step.kind === "analyzing" ? `Analyzing "${step.text}"` : `Looking up "${step.lemma}"`;
}
