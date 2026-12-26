import type { TextLine } from "#lines/text-line.types.ts";

/** The part of `@arcships/light-ocr` that we use. */
export interface LightOcrModule {
  createEngine(options: {
    readonly execution: { readonly provider: "cpu" };
    readonly recognitionScoreThreshold: number;
  }): Promise<LightOcrEngine>;
}

export interface LightOcrEngine {
  /** Takes PNG and JPEG and turns the picture as its EXIF says. */
  recognizeEncoded(image: Uint8Array): Promise<{ readonly lines: readonly TextLine[] }>;
  close(): Promise<void>;
}
