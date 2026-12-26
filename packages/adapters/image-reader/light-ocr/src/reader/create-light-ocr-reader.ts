import type { ImageReader, ImageReaderError, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { installNpmPackages } from "@w2d/download";
import type { LightOcrEngine } from "#engine/engine.types.ts";
import { enginePackages } from "#engine/engine-packages.ts";
import { engineFolder, isEngineInstalled, loadEngine } from "#engine/load-engine.ts";
import { arrangeLines } from "#lines/arrange-lines.ts";

export interface LightOcrOptions {
  /** Where the engine is, or will be after the first picture. */
  readonly folder: string;
  /** E.g. `win32-x64` or `linux-x64-musl`. */
  readonly system: string;
  readonly fetch: typeof fetch;
}

/** Below it is what the engine "sees" in a drawing, not letters. */
const MIN_CONFIDENCE = 0.5;

/** Reads text on this computer: the picture is not sent anywhere. Ask `canRead` first. */
export function createLightOcrReader({ folder, system, fetch }: LightOcrOptions): ImageReader {
  return {
    async readText(image) {
      const packages = enginePackages(system);
      if (!packages) {
        return unavailable(`no text reader for ${system}`);
      }
      try {
        if (!isEngineInstalled(folder)) {
          const installed = await installNpmPackages(engineFolder(folder), packages, fetch);
          if (!installed.ok) {
            return unavailable(installed.error.message);
          }
        }
        const engine = await loadEngine(folder).createEngine({
          // The same answer on every computer; a video card would not be faster for one picture.
          execution: { provider: "cpu" },
          recognitionScoreThreshold: MIN_CONFIDENCE,
        });
        return await recognize(image, engine);
      } catch (error) {
        return unavailable(String(error));
      }
    },
  };
}

async function recognize(
  image: Uint8Array,
  engine: LightOcrEngine,
): Promise<Result<string, ImageReaderError>> {
  try {
    const { lines } = await engine.recognizeEncoded(image);
    return ok(arrangeLines(lines));
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "invalid_image") {
      return err({ code: "not_an_image", message: error.message });
    }
    throw error;
  } finally {
    await engine.close();
  }
}

function unavailable(message: string): Result<never, ImageReaderError> {
  return err({ code: "unavailable", message });
}
