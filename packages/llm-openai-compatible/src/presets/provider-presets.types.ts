export interface ProviderPreset {
  readonly baseUrl: string;
  readonly defaultModel: string;
  /** Local servers work without a key. */
  readonly needsKey: boolean;
}
