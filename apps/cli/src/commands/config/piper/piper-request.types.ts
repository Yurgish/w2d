export interface PiperRequest {
  /** Without it, the user chooses one. */
  readonly voice: string | undefined;
  readonly off: boolean;
  readonly remove: boolean;
}
