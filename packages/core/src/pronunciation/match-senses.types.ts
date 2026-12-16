import type { Sense } from "../analysis/sense.schema.ts";
import type { LlmProvider } from "../ports/llm-provider.port.ts";
import type { Pronunciation } from "../ports/word-source.port.ts";
import type { Prompt } from "../shared/ask-structured.types.ts";

/** What tells one meaning from another. */
export type SenseToPronounce = Pick<
  Sense,
  "partOfSpeech" | "translations" | "definition" | "examples"
>;

export interface MatchRequest {
  readonly lemma: string;
  /** BCP 47 code. */
  readonly language: string;
  readonly senses: readonly (Pick<
    SenseToPronounce,
    "partOfSpeech" | "translations" | "definition"
  > & {
    readonly number: number;
    readonly example: string | undefined;
  })[];
  readonly pronunciations: readonly {
    readonly number: number;
    readonly partsOfSpeech: readonly string[];
    /** With accents, as the dictionary has them. */
    readonly transcriptions: readonly string[];
    readonly recordings: readonly string[];
  }[];
}

export interface MatchPrompt {
  build(request: MatchRequest, previousProblem?: string): Prompt;
}

export interface MatchDeps {
  readonly llm: LlmProvider;
  readonly prompt: MatchPrompt;
}

/** Ways to say the word; each is a group of entries that sound the same. */
export type Variants = readonly (readonly Pronunciation[])[];
