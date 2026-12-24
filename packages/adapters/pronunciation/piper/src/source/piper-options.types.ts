export interface PiperOptions {
  /** Where the engine and the voices are installed. */
  readonly folder: string;
  /** As Piper names it, e.g. `en_GB-alba-medium`. */
  readonly voice: string;
  /** For a voice made from many people, which of them speaks; from 0. */
  readonly speaker: number;
}
