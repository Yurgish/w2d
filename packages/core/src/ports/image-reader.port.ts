import type { Result } from "#domain/shared/result.ts";

export interface ImageReaderError {
  readonly code:
    | "unsupported_language"
    | "not_an_image"
    /** The reader itself does not work, e.g. it could not be downloaded. */
    | "unavailable";
  readonly message: string;
}

/** Finds text in a picture. It does not know where the picture comes from. */
export interface ImageReader {
  /** `image` is the content of the file, `language` a BCP 47 code. Lines stay lines; no text gives "". */
  readText(image: Uint8Array, language: string): Promise<Result<string, ImageReaderError>>;
}
