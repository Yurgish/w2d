import { join } from "node:path";
import { ENGINE_VERSION } from "./engine-packages.ts";

/** A new version of the engine goes to its own folder, so the old one is never half replaced. */
export function engineFolder(folder: string): string {
  return join(folder, "engine", ENGINE_VERSION);
}

export function voiceFolder(folder: string, voice: string): string {
  return join(folder, "voices", voice);
}
