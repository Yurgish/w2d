export interface AnkiError {
  readonly code: /** Anki is closed, has no AnkiConnect add-on, or did not answer in time. */
    | "unavailable"
    /** AnkiConnect requires an API key, and it is missing or wrong. */
    | "unauthorized"
    | "duplicate"
    /** A note type with our name exists, but lacks some of our fields. */
    | "note_type_mismatch"
    /** Anki refused for another reason, given in `message`. */
    | "rejected";
  /** Details for the user. Must never contain the API key. */
  readonly message: string;
}

export interface AnkiConnection {
  readonly url: string;
  readonly timeoutMs: number;
  readonly apiKey?: string | undefined;
  readonly fetch?: typeof globalThis.fetch | undefined;
}
