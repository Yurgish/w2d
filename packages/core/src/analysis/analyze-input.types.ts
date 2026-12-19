import type { LookupInput } from "../input/lookup-input.schema.ts";
import type { InputError } from "../input/normalize-input.types.ts";
import type { LlmError, LlmProvider } from "../ports/llm-provider.port.ts";
import type { AnalyzePrompt } from "../ports/prompts.port.ts";
import type { WrongAnswer } from "../shared/ask-structured.types.ts";
import type { Analysis } from "./analysis.schema.ts";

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
