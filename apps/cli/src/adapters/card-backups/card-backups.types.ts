import type { Result } from "@w2d/core";
import type { CardLook, LayoutSettings } from "@w2d/deck-anki-connect";
import type { CliError } from "#shared/cli-error.types.ts";
import type { CardBackup, SavedBackups } from "./card-backup.schema.ts";

export interface LookChange {
  readonly old: { readonly look: CardLook; readonly cards: LayoutSettings | undefined };
  /** What will be in Anki instead. */
  readonly next: CardLook;
  /** The backup that `next` comes from: the old look takes its place. */
  readonly restores?: CardBackup;
}

/** The old looks of the cards, separately for each language. */
export interface CardBackups {
  read(language: string): Promise<Result<SavedBackups, CliError>>;
  /** Call it before the change in Anki, and do not change anything if it fails. */
  add(language: string, change: LookChange): Promise<Result<undefined, CliError>>;
}
