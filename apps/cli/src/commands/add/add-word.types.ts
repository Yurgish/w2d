import type {
  AddWordDeps as CoreDeps,
  DeckError,
  FormattedList,
  ImageFile,
  LlmError,
  LookupInput,
  Result,
} from "@w2d/core";
import type { ProviderId } from "@w2d/llm-openai-compatible";
import type { LeftWord } from "#adapters/left-words/left-words.types.ts";
import type { AddWordResult } from "#shared/add-word-result.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import type { ListReport } from "#shared/list-report.types.ts";

/** Finds out why something failed, e.g. whether Anki is closed or not installed. */
export interface Diagnose {
  readonly llmError: (error: LlmError) => Promise<Diagnosis>;
  readonly deckError: (error: DeckError) => Diagnosis;
}

export interface AddWordDeps extends CoreDeps {
  readonly diagnose: Diagnose;
}

/** Flags and environment variables: they win over the config file. */
export interface AddOverrides {
  readonly provider?: ProviderId | undefined;
  readonly model?: string | undefined;
  readonly deck?: string | undefined;
}

export interface PreparedAdd {
  /** `image` goes on the card. */
  readonly add: (input: LookupInput, image?: ImageFile) => Promise<AddWordResult>;
  /** `parallel` wins over the settings. */
  readonly addList: (words: readonly LookupInput[], parallel?: number) => Promise<ListReport>;
  /** Divides a list in any format into words, without asking anything. */
  readonly formatList: (text: string) => Promise<Result<FormattedList, Diagnosis>>;
  /** Words of earlier lists that are still not added. */
  readonly findLeftWords: () => Promise<Result<readonly LeftWord[], CliError>>;
  /** True if `w2d why` can tell about the word later. */
  readonly isLogged: boolean;
  /** No generated voice says the words that nobody recorded. */
  readonly suggestsVoice: boolean;
  /** The cards in Anki have an older look than the program and the settings give. */
  readonly hasOldCards: () => Promise<boolean>;
}
