declare module "tesseract.js-core/tesseract-core-simd-lstm.js" {
  /** The part that we use. */
  export interface TesseractModule {
    readonly FS: { writeFile(path: string, data: Uint8Array): void };
    readonly TessBaseAPI: new () => {
      /** Returns 0 if the data of the language is fine. */
      Init(dataPath: null, language: string, engineMode: number): number;
      /** Reads the picture from `/input`. Returns 0 if it is a picture. */
      SetImageFile(exifOrientation: number, angle: number): number;
      Recognize(monitor: null): number;
      /** A table of all words with their places and how sure the engine is. */
      GetTSVText(page: number): string;
    };
  }

  export default function createTesseract(options: {
    readonly wasmBinary: Uint8Array;
    readonly print: (text: string) => void;
    readonly printErr: (text: string) => void;
  }): Promise<TesseractModule>;
}
