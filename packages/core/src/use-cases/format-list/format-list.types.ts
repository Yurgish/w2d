import type { LookupInput } from "#domain/input/lookup-input.schema.ts";
import type { LlmError, LlmProvider } from "#ports/llm-provider.port.ts";
import type { FormatPrompt } from "#ports/prompts.port.ts";
import type { WrongAnswer } from "#use-cases/shared/ask-structured.types.ts";

export interface FormatDeps {
  readonly llm: LlmProvider;
  readonly prompt: FormatPrompt;
  /** After each part of a long list. */
  readonly onProgress?: (done: number, total: number) => void;
}

export interface FormattedList {
  readonly words: readonly LookupInput[];
  /** Words the AI gave that the list does not have: they are left out. */
  readonly invented: readonly string[];
}

export type FormatError = LlmError | WrongAnswer;
