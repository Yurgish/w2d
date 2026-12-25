import { mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { Voice } from "@w2d/pronunciation-piper";
import {
  createPiperSource,
  installEngine,
  installVoice,
  isEngineInstalled,
  isEngineSupported,
  isVoiceInstalled,
  listSpeakers,
  listVoices,
  removeVoice,
  SAMPLES_PAGE,
} from "@w2d/pronunciation-piper";
import { playAudio } from "#adapters/audio-player/play-audio.ts";
import { openPage } from "#adapters/terminal/open-page.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { PiperDeps } from "#commands/setup/piper/piper.types.ts";
import type { Environment } from "#composition/environment/environment.types.ts";
import { version } from "#shared/version.ts";

const USER_AGENT = `words2deck/${version} (https://github.com/Yurgish/w2d)`;

export function createPiperDeps(environment: Environment, terminal: Terminal): PiperDeps {
  const { piperFolder: folder, platform } = environment;
  const { arch } = process;
  const play = (path: string) => playAudio(path, platform);
  return {
    terminal,
    isSupported: isEngineSupported(platform, arch),
    async listVoices() {
      const voices = await listVoices(USER_AGENT, fetch);
      return voices.ok ? voices : err(voices.error.message);
    },
    async install(voice) {
      const engine = isEngineInstalled(folder)
        ? ok(undefined)
        : await installEngine(folder, { platform, arch, fetch });
      const installed =
        engine.ok && !isVoiceInstalled(folder, voice.key)
          ? await installVoice(folder, voice, fetch)
          : engine;
      return installed.ok ? installed : err(installed.error.message);
    },
    listSpeakers: async (voiceKey) => (await listSpeakers(folder, voiceKey)) ?? ["0"],
    async speak({ voice: voiceKey, speaker }, text) {
      const source = createPiperSource({ folder, voice: voiceKey, speaker });
      const file = await source.loadRecording({ id: text, accent: null, synthetic: true });
      return file.ok
        ? ok(await saveTemporary(`${voiceKey}.wav`, file.value.data))
        : err(file.error.message);
    },
    async playSample(voice, speaker) {
      const sample = await downloadSample(voice, speaker);
      return sample.ok ? ok(play(sample.value)) : sample;
    },
    play,
    samplesPage: SAMPLES_PAGE,
    openPage: (url) => openPage(url, platform),
    removeVoice: (voiceKey) => removeVoice(folder, voiceKey),
  };
}

async function downloadSample(
  { key, speakers }: Voice,
  speaker: number,
): Promise<Result<string, string>> {
  const sample = speakers?.[speaker]?.sample;
  if (sample === undefined) {
    return err("the voice has no sample");
  }
  try {
    const response = await fetch(sample);
    if (!response.ok) {
      return err(`HTTP ${response.status}`);
    }
    const data = new Uint8Array(await response.arrayBuffer());
    return ok(await saveTemporary(`${key}-${speaker}-sample.mp3`, data));
  } catch (error) {
    return err(String(error));
  }
}

async function saveTemporary(name: string, data: Uint8Array): Promise<string> {
  const folder = join(tmpdir(), "w2d");
  await mkdir(folder, { recursive: true });
  const path = join(folder, name);
  await writeFile(path, data);
  return path;
}
