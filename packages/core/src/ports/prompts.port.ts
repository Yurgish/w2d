import type { Sense } from "#domain/analysis/sense.schema.ts";

/** What an AI gets: instructions and the request. */
export interface Prompt {
  readonly system: string;
  readonly prompt: string;
}

export interface AnalyzeRequest {
  readonly text: string;
  readonly context?: string;
  readonly highlight?: string;
  readonly sourceLang?: string;
  readonly nativeLang: string;
  readonly learningLangs: readonly string[];
}

export interface AnalyzePrompt {
  build(request: AnalyzeRequest, previousProblem?: string): Prompt;
}

export interface FormatRequest {
  /** Lines of a list in any format, e.g. "apple, pear" or "1. apple — яблуко". */
  readonly text: string;
  readonly nativeLang: string;
  readonly learningLangs: readonly string[];
}

export interface FormatPrompt {
  build(request: FormatRequest, previousProblem?: string): Prompt;
}

export interface MatchRequest {
  readonly lemma: string;
  /** BCP 47 code. */
  readonly language: string;
  readonly senses: readonly (Pick<Sense, "partOfSpeech" | "translations" | "definition"> & {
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
