export interface ResolvedPreset {
  readonly options: { readonly baseUrl: string; readonly model: string };
  /** `undefined` if the provider does not need a key. */
  readonly apiKey: string | undefined;
}

export interface MissingKeyError {
  readonly code: "missing_key";
  /** Ready to show to the user. */
  readonly message: string;
}
