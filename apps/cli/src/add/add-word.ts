import type { AddWordError, AnalyzeError, LookupInput, NoteError } from "@w2d/core";
import { addWord as addToDeck, err, ok } from "@w2d/core";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import type { AddedNote, AddWordDeps, AddWordResult } from "./add-word.types.ts";
import { terminalChoice } from "./terminal-choice.ts";

/** Adds one note for each pronunciation that the user wants, and finds out why some failed. */
export async function addWord(
  typed: LookupInput,
  { terminal, diagnoseLlmError, diagnoseDeckError, ...deps }: AddWordDeps,
): Promise<AddWordResult> {
  const result = await addToDeck(typed, {
    ...deps,
    user: terminalChoice(terminal),
    progress: (step, task) =>
      terminal.withProgress(
        step.kind === "analyzing" ? `Analyzing "${step.text}"` : `Looking up "${step.lemma}"`,
        task,
      ),
  });
  if (!result.ok) {
    const { learningLangs } = deps.profile;
    return err(
      await diagnoseAttempt(result.error, learningLangs, { diagnoseLlmError, diagnoseDeckError }),
    );
  }
  return ok(
    result.value.map((note): AddedNote => {
      if (note.ok) {
        return note;
      }
      const { analysis, error } = note.error;
      return err({ analysis, error: diagnoseNote(error, diagnoseDeckError) });
    }),
  );
}

async function diagnoseAttempt(
  error: AddWordError,
  learning: readonly string[],
  {
    diagnoseLlmError,
    diagnoseDeckError,
  }: Pick<AddWordDeps, "diagnoseLlmError" | "diagnoseDeckError">,
): Promise<Diagnosis> {
  switch (error.code) {
    case "analyze":
      return diagnoseAnalysis(error.cause, diagnoseLlmError);
    case "deck":
      return diagnoseDeckError(error.cause);
    case "wrong_language":
      return { code: "wrong_language", detected: error.detected, learning };
    case "not_found":
    case "unclear":
      return { code: error.code, text: error.text };
    case "cancelled":
    case "unanswered":
      return { code: error.code, detail: error.message };
  }
}

async function diagnoseAnalysis(
  error: AnalyzeError,
  diagnoseLlmError: AddWordDeps["diagnoseLlmError"],
): Promise<Diagnosis> {
  switch (error.code) {
    case "empty_input":
      return { code: "empty_input" };
    case "wrong_answer":
      return { code: "wrong_answer", detail: error.message };
    case "unauthorized":
    case "rate_limited":
    case "unavailable":
    case "invalid_response":
      return diagnoseLlmError({ code: error.code, message: error.message });
  }
}

function diagnoseNote(
  error: NoteError,
  diagnoseDeckError: AddWordDeps["diagnoseDeckError"],
): Diagnosis {
  switch (error.code) {
    case "skipped":
      return { code: "skipped" };
    case "cancelled":
    case "unanswered":
      return { code: error.code, detail: error.message };
    default:
      return diagnoseDeckError(error);
  }
}
