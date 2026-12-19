export interface ResolvedPreset {
  readonly options: { readonly baseUrl: string; readonly model: string };
  readonly needsKey: boolean;
}
