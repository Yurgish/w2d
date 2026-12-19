export interface OpenAiCompatibleDeps {
  readonly apiKey?: string | undefined;
  readonly fetch?: typeof globalThis.fetch;
}
