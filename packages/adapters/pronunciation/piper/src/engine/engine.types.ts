/** The part of `sherpa-onnx-node` that we use. */
export interface SherpaModule {
  readonly OfflineTts: {
    createAsync(config: TtsConfig): Promise<OfflineTts>;
  };
}

export interface TtsConfig {
  readonly model: {
    readonly vits: { readonly model: string; readonly tokens: string; readonly dataDir: string };
    readonly numThreads: number;
  };
  readonly maxNumSentences: number;
}

export interface OfflineTts {
  generateAsync(request: { text: string; sid: number; speed: number }): Promise<{
    samples: Float32Array;
    sampleRate: number;
  }>;
}
