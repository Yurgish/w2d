export interface InstalledVoice {
  readonly model: string;
  readonly tokens: string;
  readonly espeakData: string;
  /** From its model card; `null` if it does not say. */
  readonly license: string | null;
  /** The name of each speaker by its number; a number if the voice gives no name. */
  readonly speakers: readonly string[];
}
