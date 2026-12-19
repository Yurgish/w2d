import type { SecretStore } from "@w2d/core";
import type { ListModels } from "@w2d/llm-openai-compatible";
import type { Config } from "#adapters/config-file/config.schema.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";

export interface SetupDeps {
  readonly terminal: Terminal;
  readonly secrets: SecretStore;
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly listModels: ListModels;
  /** `undefined` if Anki answers. */
  readonly findAnkiProblem: (anki: Config["anki"]) => Promise<Diagnosis | undefined>;
  readonly openPage: (url: string) => void;
}

export interface ProviderAccess {
  /** `undefined` if the provider could not be asked. */
  readonly models: readonly string[] | undefined;
  /** The key that the user has just typed: it is not saved yet. */
  readonly newKey?: string;
}

export interface ModelQuestion {
  readonly providerName: string;
  readonly defaultModel: string;
  /** The model in the settings, if it belongs to the chosen provider. */
  readonly current: string | undefined;
  /** What the provider offers; `undefined` if it could not be asked. */
  readonly models: readonly string[] | undefined;
  /** A local provider lists only installed models, so all of them are offered. */
  readonly offerAll: boolean;
}
