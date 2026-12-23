import type { FormattedList, LookupInput, Result } from "@w2d/core";
import type { CommandOutput } from "#present/command-output.types.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";

/** A list file as read, before anything is divided. */
export interface ListFile {
  readonly path: string;
  readonly text: string;
  readonly lines: readonly LookupInput[];
}

export type FormatText = (text: string) => Promise<Result<FormattedList, Diagnosis>>;

export type Reviewed =
  | { readonly kind: "add"; readonly words: readonly LookupInput[] }
  /** Saved for editing, or nothing to do: the command says this and ends. */
  | { readonly kind: "done"; readonly output: CommandOutput };
