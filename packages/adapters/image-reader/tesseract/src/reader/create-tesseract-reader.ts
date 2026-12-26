// oxlint-disable-next-line triple-slash-reference -- the CLI checks this file from src and sees no declaration otherwise
/// <reference path="./tesseract-core.d.ts" />
import type { ImageReader, ImageReaderError, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import createTesseract from "tesseract.js-core/tesseract-core-simd-lstm.js";
import type { LoadDataFile } from "#data/data-file.types.ts";
import { ENGINE_FILE } from "#data/engine-file.ts";
import { languageFile } from "#data/language-file.ts";
import { keepClearText } from "./keep-clear-text.ts";
import { readOrientation } from "./read-orientation.ts";

/** Any name: the engine finds the data of the language by it. */
const DATA_NAME = "text";
const NEURAL_NETWORK_ONLY = 1;
const FIRST_PAGE = 0;

/** Reads printed text on this computer: the picture is not sent anywhere. */
export function createTesseractReader(loadFile: LoadDataFile): ImageReader {
  return {
    async readText(image, language) {
      const trained = languageFile(language);
      if (!trained) {
        return err({ code: "unsupported_language", message: `no data for ${language}` });
      }
      const [engine, data] = await Promise.all([loadFile(ENGINE_FILE), loadFile(trained)]);
      if (!engine.ok) {
        return unavailable(engine.error.message);
      }
      if (!data.ok) {
        return unavailable(data.error.message);
      }
      try {
        return await recognize(image, engine.value, await unzip(data.value));
      } catch (error) {
        return unavailable(String(error));
      }
    },
  };
}

async function recognize(
  image: Uint8Array,
  engine: Uint8Array,
  trainedData: Uint8Array,
): Promise<Result<string, ImageReaderError>> {
  const tesseract = await createTesseract({ wasmBinary: engine, print() {}, printErr() {} });
  tesseract.FS.writeFile(`${DATA_NAME}.traineddata`, trainedData);
  tesseract.FS.writeFile("/input", image);

  const api = new tesseract.TessBaseAPI();
  if (api.Init(null, DATA_NAME, NEURAL_NETWORK_ONLY) !== 0) {
    return unavailable("the data of the language does not work");
  }
  if (api.SetImageFile(readOrientation(image), 0) !== 0) {
    return err({ code: "not_an_image", message: "not a PNG, JPEG, WebP, or GIF picture" });
  }
  api.Recognize(null);
  return ok(keepClearText(api.GetTSVText(FIRST_PAGE)));
}

async function unzip(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([new Uint8Array(data)]).stream();
  const unzipped = stream.pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(unzipped).arrayBuffer());
}

function unavailable(message: string): Result<never, ImageReaderError> {
  return err({ code: "unavailable", message });
}
