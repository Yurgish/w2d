export interface CliError {
  readonly code:
    | "config"
    | "ai"
    | "anki"
    | "invalid_input"
    | "not_found"
    | "unclear"
    | "wrong_language"
    | "log"
    | "cancelled"
    | "no_terminal";
  /** Shown to the user as is. */
  readonly message: string;
}
