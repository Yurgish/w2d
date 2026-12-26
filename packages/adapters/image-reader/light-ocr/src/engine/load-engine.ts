import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import type { LightOcrModule } from "./engine.types.ts";
import { ENGINE_VERSION, MAIN_PACKAGE } from "./engine-packages.ts";

/** A new version of the engine goes to its own folder, so the old one is never half replaced. */
export function engineFolder(folder: string): string {
  return join(folder, "light-ocr", ENGINE_VERSION);
}

/** The main package is installed last, so with it everything is there. */
export function isEngineInstalled(folder: string): boolean {
  return existsSync(join(engineFolder(folder), "node_modules", MAIN_PACKAGE, "package.json"));
}

/** The engine is downloaded at run time, so it is loaded from its folder and not imported. */
export function loadEngine(folder: string): LightOcrModule {
  const require = createRequire(join(engineFolder(folder), "index.js"));
  const loaded: unknown = require(MAIN_PACKAGE);
  if (!isLightOcr(loaded)) {
    throw new Error("the text reader has an unexpected shape");
  }
  return loaded;
}

function isLightOcr(value: unknown): value is LightOcrModule {
  return typeof value === "object" && value !== null && "createEngine" in value;
}
