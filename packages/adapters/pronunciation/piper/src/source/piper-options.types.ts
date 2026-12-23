export interface PiperOptions {
  /** Where the engine and the voices are installed. */
  readonly folder: string;
  /** As Piper names it, e.g. `en_GB-alba-medium`. */
  readonly voice: string;
}
