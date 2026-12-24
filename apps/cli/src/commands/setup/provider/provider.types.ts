import type { SecretStore } from "@w2d/core";
import type { ListModels, ProviderId } from "@w2d/llm-openai-compatible";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";

export interface ProviderDeps {
  readonly terminal: Terminal;
  readonly secrets: SecretStore;
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly listModels: ListModels;
}

export interface ProviderAccess {
  /** `undefined` if the provider could not be asked. */
  readonly models: readonly string[] | undefined;
  /** The key that the user has just typed: it is not saved yet. */
  readonly newKey?: string;
}

export interface ProviderAnswer {
  readonly provider: ProviderId;
  readonly model: string;
  /** The model of the preset. */
  readonly defaultModel: string;
  readonly baseUrl: string;
  /** Typed by the user and not saved yet. */
  readonly newKey: string | undefined;
}
