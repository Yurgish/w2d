import type { AnkiSystem } from "@w2d/deck-anki-connect";

/** Everything the program knows about where it runs. */
export interface Environment extends AnkiSystem {
  readonly platform: NodeJS.Platform;
  readonly configPath: string;
  readonly logPath: string;
  readonly leftWordsPath: string;
  readonly cardBackupsFolder: string;
  readonly noteBackupsFolder: string;
  readonly cardStylesPath: string;
  readonly installIdPath: string;
  readonly piperFolder: string;
  readonly imageReaderFolder: string;
}
