import type { AddWordError, AnalyzeError, LookupInput, NoteError, Refusal } from "@w2d/core";
import { addWord as addToDeck, err, ok } from "@w2d/core";
import { analyzePrompt } from "@w2d/prompts";
import { describeDeckError } from "#anki/describe-deck-error.ts";
import { languageName } from "#language/language-name.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { AddedNote, AddWordDeps, AddWordResult } from "./add-word.types.ts";
import { formatSenses } from "./describe-duplicate.ts";
import { terminalChoice } from "./terminal-choice.ts";

/** Adds one note for each pronunciation that the user wants. */
export async function addWord(
  typed: LookupInput,
  { terminal, explainLlmError, explainDeckError, ...deps }: AddWordDeps,
): Promise<AddWordResult> {
  const result = await addToDeck(typed, {
    ...deps,
    prompt: analyzePrompt,
    user: terminalChoice(terminal),
    progress: (step, task) =>
      terminal.withProgress(
        step.kind === "analyzing" ? `Analyzing "${step.text}"` : `Looking up "${step.lemma}"`,
        task,
      ),
  });
  if (!result.ok) {
    const { error } = result;
    switch (error.code) {
      case "analyze":
        return err(await describeAnalyzeError(error.cause, explainLlmError));
      case "deck":
        return err({ code: "anki", message: explainDeckError(error.cause) });
      default:
        return err(describeError(error, deps.profile.learningLangs));
    }
  }

  const several = result.value.length > 1;
  return ok(
    result.value.map((note): AddedNote => {
      if (note.ok) {
        return note;
      }
      const { analysis, error } = note.error;
      const { code, message } = describeNoteError(error);
      const about = formatSenses(analysis.senses.map(({ translations }) => translations));
      return err({ code, message: several ? `${about}: ${message}` : message });
    }),
  );
}

function describeNoteError(error: NoteError): CliError {
  switch (error.code) {
    case "skipped":
      return { code: "cancelled", message: "Nothing was changed" };
    case "cancelled":
    case "unanswered":
      return describeRefusal(error);
    default:
      return describeDeckError(error);
  }
}

function describeError(
  error: Exclude<AddWordError, { readonly code: "analyze" | "deck" }>,
  learning: readonly string[],
): CliError {
  const name = (code: string) => languageName(code) ?? code;
  switch (error.code) {
    case "not_found":
      return { code: "not_found", message: `"${error.text}" was not found, check the spelling` };
    case "wrong_language":
      return {
        code: "wrong_language",
        message: `This looks like ${name(error.detected)}, but you are learning ${learning.map(name).join(", ")}`,
      };
    case "unclear":
      return { code: "unclear", message: `Could not tell what to learn from "${error.text}"` };
    case "cancelled":
    case "unanswered":
      return describeRefusal(error);
  }
}

function describeRefusal({ code, message }: Refusal): CliError {
  return { code: code === "unanswered" ? "no_terminal" : "cancelled", message };
}

async function describeAnalyzeError(
  error: AnalyzeError,
  explainLlmError: AddWordDeps["explainLlmError"],
): Promise<CliError> {
  switch (error.code) {
    case "empty_input":
      return { code: "invalid_input", message: "There is no word to analyze" };
    case "wrong_answer":
      return { code: "ai", message: `The AI gave a wrong answer, try again: ${error.message}` };
    case "unauthorized":
    case "rate_limited":
    case "unavailable":
    case "invalid_response":
      return { code: "ai", message: await explainLlmError({ ...error, code: error.code }) };
  }
}
