import type { Sense } from "../analysis/sense.schema.ts";
import type { LlmProvider } from "../ports/llm-provider.port.ts";
import type { MatchPrompt } from "../ports/prompts.port.ts";
import type { Pronunciation } from "../ports/word-source.port.ts";

/** What tells one meaning from another. */
export type SenseToPronounce = Pick<
  Sense,
  "partOfSpeech" | "translations" | "definition" | "examples"
>;

export interface MatchDeps {
  readonly llm: LlmProvider;
  readonly prompt: MatchPrompt;
}

/** Ways to say the word; each is a group of entries that sound the same. */
export type Variants = readonly (readonly Pronunciation[])[];
