import { ok } from "@w2d/core";
import type { Voice } from "@w2d/pronunciation-piper";
import { VoiceQuality } from "@w2d/pronunciation-piper";
import { vi } from "vitest";
import type { Playback } from "#adapters/audio-player/playback.types.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { PiperDeps } from "#commands/setup/piper/piper.types.ts";

export const stubVoice = (key: string, size = 21e6): Voice => {
  const [locale = "", name = "", quality = "medium"] = key.split("-");
  return {
    key,
    language: locale.replace("_", "-"),
    name,
    quality: VoiceQuality.parse(quality),
    url: `https://example.org/${key}.tar.bz2`,
    sha256: "0".repeat(64),
    size,
    speakers: [{ name: "0", sample: `https://samples/${key}/speaker_0.mp3` }],
  };
};

/** For tests: every download and voice works, and nothing is played aloud. */
export function stubPiper(terminal: Terminal, voices: readonly Voice[] = []) {
  const deps = {
    terminal,
    isSupported: true,
    listVoices: vi.fn<PiperDeps["listVoices"]>(async () => ok(voices)),
    install: vi.fn<PiperDeps["install"]>(async () => ok(undefined)),
    listSpeakers: vi.fn<PiperDeps["listSpeakers"]>(async () => ["0"]),
    speak: vi.fn<PiperDeps["speak"]>(async ({ voice }) => ok(`/tmp/${voice}.wav`)),
    playSample: vi.fn<PiperDeps["playSample"]>(async () => ok(stubPlayback())),
    play: vi.fn<PiperDeps["play"]>(stubPlayback),
    samplesPage: "https://samples/",
    openPage: vi.fn<PiperDeps["openPage"]>(),
    removeVoice: vi.fn<PiperDeps["removeVoice"]>(async () => undefined),
  } satisfies PiperDeps;
  return deps;
}

function stubPlayback(): Playback {
  return { ended: Promise.resolve("played"), stop: vi.fn() };
}
