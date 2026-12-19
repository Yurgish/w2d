import type { Result } from "@w2d/core";
import type { CliError } from "#shared/cli-error.types.ts";

export type TerminalError = Extract<CliError, { code: "cancelled" | "no_terminal" }>;

export interface Choice {
  readonly value: string;
  readonly label: string;
}

/** A question fails when the user cancels it or there is nobody to ask. */
export interface Terminal {
  info(message: string): void;
  warn(message: string): void;
  /** "No" is the same as cancelling. `suggested` is the answer for a plain Enter. */
  confirm(message: string, suggested?: boolean): Promise<Result<undefined, TerminalError>>;
  /** `suggested` is the value for a plain Enter; without it, the first one. */
  select(
    message: string,
    choices: readonly Choice[],
    suggested?: string,
  ): Promise<Result<string, TerminalError>>;
  /** At least one value. `suggested` are those for a plain Enter. */
  selectMany(
    message: string,
    choices: readonly Choice[],
    suggested: readonly string[],
  ): Promise<Result<readonly string[], TerminalError>>;
  /** `validate` returns what is wrong with the value. */
  ask(
    message: string,
    validate?: (value: string) => string | undefined,
  ): Promise<Result<string, TerminalError>>;
  /** Hidden input, for API keys. */
  secret(
    message: string,
    validate?: (value: string) => string | undefined,
  ): Promise<Result<string, TerminalError>>;
  withProgress<T>(message: string, task: () => Promise<T>): Promise<T>;
}
