import type { Result } from "#domain/shared/result.ts";

export interface SecretError {
  readonly code: /** There is no store on this system, or it is locked. */ "unavailable" | "failed";
  /** Details for the user. Must never contain the secret. */
  readonly message: string;
}

/** Where a client keeps API keys and other secrets: never in a settings file. */
export interface SecretStore {
  /** Returns `null` if nothing is saved under the name. */
  get(name: string): Promise<Result<string | null, SecretError>>;
  set(name: string, value: string): Promise<Result<undefined, SecretError>>;
  /** Succeeds if nothing is saved under the name. */
  delete(name: string): Promise<Result<undefined, SecretError>>;
}
