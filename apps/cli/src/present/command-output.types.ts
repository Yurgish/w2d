export interface CommandMessage {
  /** Errors go to stderr; `plain` is printed as it is; `path` too, but as a link where the terminal can. */
  readonly kind: "success" | "info" | "error" | "plain" | "path";
  readonly text: string;
}

/** Everything that a command has to say at the end. */
export interface CommandOutput {
  readonly messages: readonly CommandMessage[];
  /** True if anything failed, also one note of several: then the exit code is 1. */
  readonly failed: boolean;
}
