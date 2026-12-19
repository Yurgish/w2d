import type { Analysis } from "#domain/analysis/analysis.schema.ts";
import type { LookupInput } from "#domain/input/lookup-input.schema.ts";
import type { InputError } from "#domain/input/normalize-input.types.ts";
import type { LlmError, LlmProvider } from "#ports/llm-provider.port.ts";
import type { AnalyzePrompt } from "#ports/prompts.port.ts";
import type { WrongAnswer } from "#use-cases/shared/ask-structured.types.ts";

export interface AnalyzeDeps {
  readonly llm: LlmProvider;
  readonly prompt: AnalyzePrompt;
}

export interface AnalyzedInput {
  readonly analysis: Analysis;
  /** The normalized input that the analysis describes. */
  readonly input: LookupInput;
}

export type AnalyzeError = InputError | LlmError | WrongAnswer;
