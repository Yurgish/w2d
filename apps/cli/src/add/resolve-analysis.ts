import type {
  Analysis,
  AnalyzedInput,
  AnalyzeError,
  LookupInput,
  Profile,
  Result,
} from "@w2d/core";
import { analyzeInput, err, ok, primaryLanguage } from "@w2d/core";
import { analyzePrompt } from "@w2d/prompts";
import { languageName } from "../language/language-name.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import type { Terminal } from "../terminal/terminal.types.ts";
import type { AddWordDeps } from "./add-word.types.ts";

/** Enough for a sentence with a typo: fix it, choose a phrase, analyze the phrase. */
const MAX_ROUNDS = 3;

export async function resolveAnalysis(
  typed: LookupInput,
  {
    profile,
    llm,
    terminal,
    explainLlmError,
  }: Pick<AddWordDeps, "profile" | "llm" | "terminal" | "explainLlmError">,
): Promise<Result<AnalyzedInput, CliError>> {
  let input = typed;
  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const answer = await terminal.withProgress(`Analyzing "${input.text}"`, () =>
      analyzeInput(input, profile, { llm, prompt: analyzePrompt }),
    );
    if (!answer.ok) {
      return err(await describeAnalyzeError(answer.error, explainLlmError));
    }

    const { analysis } = answer.value;
    if (analysis.status === "not_found") {
      return err({
        code: "not_found",
        message: `"${input.text}" was not found, check the spelling`,
      });
    }
    const wrongLanguage = checkLanguage(analysis, profile);
    if (wrongLanguage) {
      return err(wrongLanguage);
    }

    if (analysis.status === "ok") {
      return answer;
    }

    const clarified = await clarify(analysis, input, terminal);
    if (!clarified.ok) {
      return clarified;
    }
    input = clarified.value;
  }
  return err(unclear(input.text));
}

async function clarify(
  { correctedSpelling, clarification }: Analysis,
  input: LookupInput,
  terminal: Terminal,
): Promise<Result<LookupInput, CliError>> {
  if (correctedSpelling) {
    const accepted = await terminal.confirm(`Did you mean "${correctedSpelling}"?`);
    return accepted.ok ? ok({ ...input, text: correctedSpelling }) : accepted;
  }

  if (!clarification || clarification.options.length === 0) {
    return err(unclear(input.text));
  }
  const choices = clarification.options.map((option) => ({ value: option, label: option }));
  const chosen = await terminal.select(clarification.question, choices);
  if (!chosen.ok) {
    return chosen;
  }
  return ok({ ...input, text: chosen.value, context: input.context ?? input.text });
}

function checkLanguage(
  { detectedLanguage }: Analysis,
  { nativeLang, learningLangs }: Profile,
): CliError | undefined {
  const known = [nativeLang, ...learningLangs].map(primaryLanguage);
  if (known.includes(primaryLanguage(detectedLanguage))) {
    return undefined;
  }

  const name = (code: string) => languageName(code) ?? code;
  return {
    code: "wrong_language",
    message: `This looks like ${name(detectedLanguage)}, but you are learning ${learningLangs.map(name).join(", ")}`,
  };
}

function unclear(text: string): CliError {
  return { code: "unclear", message: `Could not tell what to learn from "${text}"` };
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
