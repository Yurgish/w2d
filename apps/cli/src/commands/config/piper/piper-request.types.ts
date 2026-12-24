export interface PiperRequest {
  /** Without it, the user chooses one. */
  readonly voice: string | undefined;
  /** For a voice made from many people; without it, the first one or the one asked for. */
  readonly speaker: number | undefined;
  readonly off: boolean;
  readonly remove: boolean;
}
