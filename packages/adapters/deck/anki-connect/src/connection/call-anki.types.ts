export interface AnkiConnection {
  readonly url: string;
  readonly timeoutMs: number;
  readonly apiKey?: string | undefined;
  readonly fetch?: typeof globalThis.fetch | undefined;
}
