import { rm } from "node:fs/promises";
import { voiceFolder } from "#engine/piper-folders.ts";

export async function removeVoice(folder: string, key: string): Promise<void> {
  await rm(voiceFolder(folder, key), { recursive: true, force: true });
}
