import type { LookupInput, UserChoice } from "@w2d/core";
import type { LeftWords } from "#adapters/left-words/left-words.types.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { AddWordResult } from "#shared/add-word-result.types.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";

export type AddOne = (word: LookupInput, user: UserChoice) => Promise<AddWordResult>;

export interface AddListDeps {
  readonly parallel: number;
  readonly user: UserChoice;
  readonly terminal: Pick<Terminal, "interactive" | "info" | "line" | "progress">;
  /** False when no source of pronunciation is set for the language. */
  readonly looksUpAudio: boolean;
  readonly leftWords: LeftWords;
  /** Before the first word, so no tokens are spent when Anki is closed. */
  readonly checkDeck: () => Promise<Diagnosis | undefined>;
  /** `pause` waits while the AI takes no more requests. */
  readonly createAdd: (pause: (ms: number) => Promise<void>) => AddOne;
}
