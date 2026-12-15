import type { LookupInput } from "../input/lookup-input.schema.ts";
import type { InputError } from "../input/normalize-input.types.ts";
import type { LlmError, LlmProvider } from "../ports/llm-provider.port.ts";
import type { Analysis } from "./analysis.schema.ts";

export interface AnalyzeRequest {
  readonly text: string;
  readonly context?: string;
  readonly highlight?: string;
  readonly sourceLang?: string;
  readonly nativeLang: string;
  readonly learningLangs: readonly string[];
}

export interface AnalyzePrompt {
  build(
    request: AnalyzeRequest,
    previousProblem?: string,
  ): { readonly system: string; readonly prompt: string };
}

export interface AnalyzeDeps {
  readonly llm: LlmProvider;
  readonly prompt: AnalyzePrompt;
}

export interface AnalyzedInput {
  readonly analysis: Analysis;
  /** The normalized input that the analysis describes. */
  readonly input: LookupInput;
}

export type AnalyzeError =
  InputError | LlmError | { readonly code: "invalid_analysis"; readonly message: string };
