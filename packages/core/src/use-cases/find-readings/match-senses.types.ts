import type { Pronunciation } from "#domain/pronunciation/word-entry.types.ts";
import type { LlmProvider } from "#ports/llm-provider.port.ts";
import type { MatchPrompt } from "#ports/prompts.port.ts";

export interface MatchDeps {
  readonly llm: LlmProvider;
  readonly prompt: MatchPrompt;
}

/** Ways to say the word; each is a group of entries that sound the same. */
export type Variants = readonly (readonly Pronunciation[])[];
