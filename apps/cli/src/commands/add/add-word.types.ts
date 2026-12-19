import type { AddWordDeps as CoreDeps, DeckError, LlmError, LookupInput } from "@w2d/core";
import type { ProviderId } from "@w2d/llm-openai-compatible";
import type { AddWordResult } from "#shared/add-word-result.types.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import type { Terminal } from "#terminal/terminal.types.ts";

/** Finds out why something failed, e.g. whether Anki is closed or not installed. */
export interface Diagnose {
  readonly llmError: (error: LlmError) => Promise<Diagnosis>;
  readonly deckError: (error: DeckError) => Diagnosis;
}

export interface AddWordDeps extends Omit<CoreDeps, "user" | "progress"> {
  readonly terminal: Terminal;
  readonly diagnose: Diagnose;
}

/** Flags and environment variables: they win over the config file. */
export interface ProviderOverrides {
  readonly provider?: ProviderId | undefined;
  readonly model?: string | undefined;
}

export interface PreparedAdd {
  readonly add: (input: LookupInput) => Promise<AddWordResult>;
  /** True if `w2d why` can tell about the word later. */
  readonly isLogged: boolean;
}
