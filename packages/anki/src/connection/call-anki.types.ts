export interface AnkiError {
  readonly code: "unavailable" | "unauthorized" | "duplicate" | "note_type_mismatch" | "rejected";
  /** Details for the user. Must never contain the API key. */
  readonly message: string;
}

export interface AnkiConnection {
  readonly url: string;
  readonly timeoutMs: number;
  readonly apiKey?: string | undefined;
  readonly fetch?: typeof globalThis.fetch | undefined;
}
