export interface OpenAiCompatibleDeps {
  /** Not needed for local servers. */
  readonly apiKey?: string | undefined;
  /** Replaces the global `fetch`, e.g. in tests. */
  readonly fetch?: typeof globalThis.fetch;
}
