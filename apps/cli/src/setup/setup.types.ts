import type { SecretStore } from "@w2d/core";
import type { listModels } from "@w2d/llm-openai-compatible";
import type { findAnkiProblem } from "../anki/find-anki-problem.ts";
import type { openPage } from "../terminal/open-page.ts";
import type { Terminal } from "../terminal/terminal.types.ts";

export interface SetupDeps {
  readonly terminal: Terminal;
  readonly secrets: SecretStore;
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly listModels: typeof listModels;
  readonly findAnkiProblem: typeof findAnkiProblem;
  readonly openPage: typeof openPage;
}

export interface ProviderAccess {
  /** `undefined` for a provider without keys. */
  readonly apiKey: string | undefined;
  /** `undefined` if the provider could not be asked. */
  readonly models: readonly string[] | undefined;
  /** True if the user typed the key, so it must be saved. */
  readonly isNewKey: boolean;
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
