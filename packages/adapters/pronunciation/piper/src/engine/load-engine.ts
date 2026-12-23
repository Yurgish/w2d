import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import type { SherpaModule } from "./engine.types.ts";
import { engineFolder } from "./piper-folders.ts";

export function isEngineInstalled(folder: string): boolean {
  return existsSync(join(engineFolder(folder), "node_modules", "sherpa-onnx-node", "package.json"));
}

/** The engine is downloaded at run time, so it is loaded from its folder and not imported. */
export function loadEngine(folder: string): SherpaModule {
  const require = createRequire(join(engineFolder(folder), "index.js"));
  const loaded: unknown = require("sherpa-onnx-node");
  if (!isSherpa(loaded)) {
    throw new Error("the voice engine has an unexpected shape");
  }
  return loaded;
}

function isSherpa(value: unknown): value is SherpaModule {
  return typeof value === "object" && value !== null && "OfflineTts" in value;
}
