export interface CliError {
  readonly code: "config" | "log" | "cancelled" | "no_terminal";
  /** Shown to the user as is. */
  readonly message: string;
}
