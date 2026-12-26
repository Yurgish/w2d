import type { ImageReader } from "@w2d/core";
import { canRead, createLightOcrReader, isEngineInstalled } from "@w2d/image-reader-light-ocr";
import { createTesseractReader } from "@w2d/image-reader-tesseract";
import { loadCachedFile } from "#adapters/cached-file/load-cached-file.ts";
import { readSystem } from "./read-system.ts";

interface ChosenReader {
  readonly reader: ImageReader;
  /** What the first picture downloads, if it is not there yet. */
  readonly download: string | undefined;
}

/** Tesseract reads worse, but it knows more alphabets and formats and works on every system. */
export function chooseImageReader(
  image: Uint8Array,
  language: string,
  folder: string,
  system = readSystem(process),
): ChosenReader {
  if (canRead(image, language, system)) {
    return {
      reader: createLightOcrReader({ folder, system, fetch }),
      download: isEngineInstalled(folder) ? undefined : "about 85 MB, only this time",
    };
  }
  return {
    reader: createTesseractReader((file) => loadCachedFile(folder, file, fetch)),
    download: "about 6 MB the first time",
  };
}
