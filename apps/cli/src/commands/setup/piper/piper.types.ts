import type { Result } from "@w2d/core";
import type { Voice } from "@w2d/pronunciation-piper";
import type { Playback } from "#adapters/audio-player/playback.types.ts";
import type { PiperVoice } from "#adapters/config-file/pronunciation/piper-voice.schema.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";

/** The speaker to start with; one whose sample the user heard is not asked for again. */
export interface SpeakerChoice {
  readonly speaker: number;
  readonly isHeard: boolean;
}

/** What choosing a voice needs from the outside; failures carry the original message. */
export interface PiperDeps {
  readonly terminal: Terminal;
  /** False if the engine has no build for this system. */
  readonly isSupported: boolean;
  listVoices(): Promise<Result<readonly Voice[], string>>;
  /** Downloads the engine if it is missing, then the voice. */
  install(voice: Voice): Promise<Result<undefined, string>>;
  /** The names of the speakers of an installed voice by their numbers; one for most voices. */
  listSpeakers(voiceKey: string): Promise<readonly string[]>;
  /** Returns the path of the file with the text said by the voice. */
  speak(choice: PiperVoice, text: string): Promise<Result<string, string>>;
  /** Downloads the sample of the speaker and starts it; the voice has to be on the site. */
  playSample(voice: Voice, speaker: number): Promise<Result<Playback, string>>;
  play(path: string): Playback;
  readonly samplesPage: string;
  openPage(url: string): void;
  removeVoice(voiceKey: string): Promise<void>;
}
