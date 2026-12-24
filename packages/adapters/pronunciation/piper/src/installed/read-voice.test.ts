import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { voiceFolder } from "#engine/piper-folders.ts";
import { listSpeakers } from "./read-voice.ts";

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
});
afterEach(() => rm(folder, { recursive: true }));

async function installFake(key: string, config?: object): Promise<void> {
  const dir = voiceFolder(folder, key);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, `${key}.onnx`), "");
  if (config !== undefined) {
    await writeFile(join(dir, `${key}.onnx.json`), JSON.stringify(config));
  }
}

it("names the speakers of a voice by their numbers", async () => {
  await installFake("de_DE-thorsten_emotional-medium", {
    num_speakers: 3,
    speaker_id_map: { angry: 1, amused: 0 },
  });
  await installFake("en_GB-alba-medium");

  expect(await listSpeakers(folder, "de_DE-thorsten_emotional-medium")).toEqual([
    "amused",
    "angry",
    "2",
  ]);
  expect(await listSpeakers(folder, "en_GB-alba-medium")).toEqual(["0"]);
  expect(await listSpeakers(folder, "de_DE-thorsten-medium")).toBeUndefined();
});
