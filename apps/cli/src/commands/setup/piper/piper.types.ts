import type { Result } from "@w2d/core";
import type { Voice } from "@w2d/pronunciation-piper";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";

/** What choosing a voice needs from the outside; failures carry the original message. */
export interface PiperDeps {
  readonly terminal: Terminal;
  /** False if the engine has no build for this system. */
  readonly isSupported: boolean;
  listVoices(): Promise<Result<readonly Voice[], string>>;
  /** Downloads the engine if it is missing, then the voice. */
  install(voice: Voice): Promise<Result<undefined, string>>;
  /** Returns the path of the file with the text said by the voice. */
  speak(voiceKey: string, text: string): Promise<Result<string, string>>;
  /** Downloads the sample of the voice and plays it. */
  playSample(voice: Voice): Promise<Result<"played" | "opened", string>>;
  play(path: string): Promise<"played" | "opened">;
  sampleUrl(voice: Voice): string;
  readonly samplesPage: string;
  openPage(url: string): void;
  removeVoice(voiceKey: string): Promise<void>;
}
