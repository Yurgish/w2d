import type { Result } from "@w2d/core";
import type { CliError } from "#shared/cli-error.types.ts";

export type TerminalError = Extract<CliError, { code: "cancelled" | "no_terminal" }>;

export interface Choice {
  readonly value: string;
  readonly label: string;
}

export type LineMark = "done" | "skipped" | "failed" | "question";

/** One line that says what is going on; nothing without a terminal. */
export interface Progress {
  /** Replaces the text that is already there. */
  show(message: string): void;
  /** Before a question or the end; `show` brings it back. */
  hide(): void;
}

/** A question fails when the user cancels it or there is nobody to ask. */
export interface Terminal {
  /** False when nobody can answer, e.g. the input or output goes to another program. */
  readonly interactive: boolean;
  info(message: string): void;
  warn(message: string): void;
  /** One of many short lines in a row, e.g. for each word of a list. */
  line(mark: LineMark, message: string): void;
  /** "No" is the same as cancelling. `suggested` is the answer for a plain Enter. */
  confirm(message: string, suggested?: boolean): Promise<Result<undefined, TerminalError>>;
  /** `suggested` is the value for a plain Enter; without it, the first one. */
  select(
    message: string,
    choices: readonly Choice[],
    suggested?: string,
  ): Promise<Result<string, TerminalError>>;
  /** Like `select`, but typing narrows the list: for a long one. */
  search(
    message: string,
    choices: readonly Choice[],
    suggested?: string,
  ): Promise<Result<string, TerminalError>>;
  /** At least one value, unless `allowEmpty`. `suggested` are already marked. */
  selectMany(
    message: string,
    choices: readonly Choice[],
    suggested: readonly string[],
    options?: { readonly allowEmpty?: boolean },
  ): Promise<Result<readonly string[], TerminalError>>;
  /** `validate` returns what is wrong with the value. `suggested` is shown and taken on a plain Enter. */
  ask(
    message: string,
    validate?: (value: string) => string | undefined,
    suggested?: string,
  ): Promise<Result<string, TerminalError>>;
  /** The text is already in the input and can be changed; it cannot be left empty. */
  edit(message: string, text: string): Promise<Result<string, TerminalError>>;
  /** Hidden input, for API keys. */
  secret(
    message: string,
    validate?: (value: string) => string | undefined,
  ): Promise<Result<string, TerminalError>>;
  /** `whenCancelled` is printed when the user stops the program with Ctrl+C. */
  progress(whenCancelled: string): Progress;
  withProgress<T>(message: string, task: () => Promise<T>): Promise<T>;
}
