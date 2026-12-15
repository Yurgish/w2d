import type { InputError } from "../input/normalize-input.types.ts";
import type { LlmError, LlmProvider } from "../ports/llm-provider.port.ts";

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

export type AnalyzeError =
  InputError | LlmError | { readonly code: "invalid_analysis"; readonly message: string };
