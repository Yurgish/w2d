import type { InputError } from "../input/normalize-input.types.ts";
import type { LlmError, LlmProvider } from "../ports/llm-provider.port.ts";

/** Everything a prompt needs to know about one input. */
export interface AnalyzeRequest {
  readonly text: string;
  readonly context?: string;
  readonly highlight?: string;
  /** Language of `text`, when the user stated it. */
  readonly sourceLang?: string;
  /** Language of the translations. */
  readonly nativeLang: string;
  /** Languages being learned, the active one first. */
  readonly learningLangs: readonly string[];
}

/** Prompt texts live outside core, so every client passes the one it uses. */
export interface AnalyzePrompt {
  /** `problem` says what was wrong with the previous answer, when this is a retry. */
  build(
    request: AnalyzeRequest,
    problem?: string,
  ): { readonly system: string; readonly prompt: string };
}

export interface AnalyzeDeps {
  readonly llm: LlmProvider;
  readonly prompt: AnalyzePrompt;
}

export type AnalyzeError =
  | InputError
  | LlmError
  /** The answer was JSON, but did not match the schema even after a retry. */
  | { readonly code: "invalid_analysis"; readonly message: string };
