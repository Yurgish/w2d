import type { Result } from "@w2d/core";
import { err, ok, primaryLanguage } from "@w2d/core";
import type { Voice } from "@w2d/pronunciation-piper";
import type { CliError } from "#shared/cli-error.types.ts";
import { chooseSpeaker } from "./ask-speaker.ts";
import { megabytes } from "./list/describe-voice.ts";
import { findRecommended } from "./list/find-recommended.ts";
import type { PiperDeps, SpeakerChoice } from "./piper.types.ts";

const KEEP = "keep";
const SPEAKER = "speaker";
const AGAIN = "again";
const SILENT = "silent";

/** The speaker that the user heard and kept, or `undefined` to choose another voice. */
export type Verdict = Result<number | undefined, CliError>;

/** Downloads the voice and lets the user hear it say a word, so a broken voice is never saved. */
export async function tryVoice(
  voice: Voice,
  start: SpeakerChoice,
  deps: PiperDeps,
): Promise<Verdict> {
  const installed = await deps.terminal.withProgress(
    `Downloading the voice (${megabytes(voice)})`,
    () => deps.install(voice),
  );
  if (!installed.ok) {
    return err({ code: "piper_failed", detail: installed.error });
  }
  const speakers = await deps.listSpeakers(voice.key);
  const recommended = findRecommended(voice)?.speakers ?? [];
  const hasSpeakers = speakers.length > 1;
  let speaker = Math.min(start.speaker, speakers.length - 1);
  let isFirst = true;
  for (;;) {
    if (hasSpeakers && !(isFirst && start.isHeard)) {
      const asked = await chooseSpeaker(speakers, recommended, speaker, isFirst, deps.terminal);
      if (!asked.ok) {
        return asked;
      }
      speaker = asked.value;
    }
    isFirst = false;
    const heard = await hearWord(voice, speaker, hasSpeakers, deps);
    if (!heard.ok) {
      return heard;
    }
    if (heard.value === KEEP) {
      return ok(speaker);
    }
    if (heard.value !== SPEAKER) {
      return ok(undefined);
    }
  }
}

/** Says the word until the user keeps the voice or wants another speaker or voice. */
async function hearWord(
  voice: Voice,
  speaker: number,
  hasSpeakers: boolean,
  deps: PiperDeps,
): Promise<Result<string, CliError>> {
  const { terminal } = deps;
  const word = testWord(voice.language);
  const spoken = await terminal.withProgress("Starting the voice", () =>
    deps.speak({ voice: voice.key, speaker }, word),
  );
  if (!spoken.ok) {
    return err({ code: "piper_failed", detail: spoken.error });
  }
  for (;;) {
    const playback = deps.play(spoken.value);
    const heard = await terminal.select(
      `The voice said "${word}". Did you hear it?`,
      [
        { value: KEEP, label: "Yes, use this voice" },
        ...(hasSpeakers ? [{ value: SPEAKER, label: "Try another speaker" }] : []),
        { value: "other", label: "Choose another voice" },
        { value: SILENT, label: "I hear nothing" },
      ],
      KEEP,
    );
    playback.stop();
    if (!heard.ok || heard.value !== SILENT) {
      return heard;
    }
    const next = await askWhenSilent(voice.speakers?.[speaker]?.sample, spoken.value, deps);
    if (!next.ok || next.value !== AGAIN) {
      return next;
    }
  }
}

/** The sample on the site tells whether the voice or the player of the terminal is at fault. */
async function askWhenSilent(
  sample: string | undefined,
  path: string,
  deps: PiperDeps,
): Promise<Result<string, CliError>> {
  if (sample === undefined) {
    deps.terminal.info(`Open the word in a player to check your sound: ${path}`);
  } else {
    deps.openPage(sample);
    deps.terminal.info(
      `The sample of the voice is open in your browser. If you hear it there, the terminal cannot play sound; the word is in ${path}`,
    );
  }
  return deps.terminal.select("What now?", [
    { value: AGAIN, label: "Play the word again" },
    { value: "other", label: "Choose another voice" },
  ]);
}

/** The name of the language in itself, e.g. "English" or "Deutsch". */
function testWord(language: string): string {
  const code = primaryLanguage(language);
  return new Intl.DisplayNames([code], { type: "language" }).of(code) ?? code;
}
