import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { voiceFolder } from "#engine/piper-folders.ts";
import { nameSpeakers } from "#voices/name-speakers.ts";
import type { InstalledVoice } from "./installed-voice.types.ts";
import { VoiceConfig } from "./voice-config.schema.ts";

export function isVoiceInstalled(folder: string, key: string): boolean {
  return existsSync(join(voiceFolder(folder, key), "tokens.txt"));
}

/** The int8 copy keeps the name of the model, so the file is found by its extension. */
export async function readVoice(folder: string, key: string): Promise<InstalledVoice | undefined> {
  const dir = voiceFolder(folder, key);
  try {
    const model = (await readdir(dir)).find((name) => name.endsWith(".onnx"));
    if (model === undefined) {
      return undefined;
    }
    const card = await readFile(join(dir, "MODEL_CARD"), "utf8").catch(() => "");
    const config = await readFile(join(dir, `${model}.json`), "utf8").catch(() => "{}");
    return {
      model: join(dir, model),
      tokens: join(dir, "tokens.txt"),
      espeakData: join(dir, "espeak-ng-data"),
      license: /^\* License: (.+)$/m.exec(card)?.[1]?.trim() ?? null,
      speakers: speakersOf(VoiceConfig.parse(JSON.parse(config))),
    };
  } catch {
    return undefined;
  }
}

export async function listSpeakers(
  folder: string,
  key: string,
): Promise<readonly string[] | undefined> {
  return (await readVoice(folder, key))?.speakers;
}

function speakersOf({ num_speakers, speaker_id_map }: VoiceConfig): string[] {
  return nameSpeakers(num_speakers, speaker_id_map);
}
