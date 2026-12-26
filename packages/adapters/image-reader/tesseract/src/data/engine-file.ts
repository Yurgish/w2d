import type { DataFile } from "./data-file.types.ts";

/** The code of the engine is in the program, so this part must be of the version in `package.json`. */
const VERSION = "7.0.0";

export const ENGINE_FILE: DataFile = {
  name: `tesseract-core-${VERSION}.wasm`,
  url: `https://cdn.jsdelivr.net/npm/tesseract.js-core@${VERSION}/tesseract-core-simd-lstm.wasm`,
  sha256: "NOjVDKwhZCfYa/OX1hD92fSUklObvN+/zMTtogyBC+o=",
};
