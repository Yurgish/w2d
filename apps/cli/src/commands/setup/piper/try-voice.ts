import type { Result } from "@w2d/core";
import { err, ok, primaryLanguage } from "@w2d/core";
import type { Voice } from "@w2d/pronunciation-piper";
import type { CliError } from "#shared/cli-error.types.ts";
import { megabytes } from "./describe-voice.ts";
import type { PiperDeps } from "./piper.types.ts";

const KEEP = "keep";
const AGAIN = "again";
const SILENT = "silent";

/** `true` if the user keeps the voice, `false` for another one. */
export type Verdict = Result<boolean, CliError>;

/** Downloads the voice and lets the user hear it say a word, so a broken voice is never saved. */
export async function tryVoice(voice: Voice, deps: PiperDeps): Promise<Verdict> {
  const { terminal } = deps;
  const installed = await terminal.withProgress(`Downloading the voice (${megabytes(voice)})`, () =>
    deps.install(voice),
  );
  if (!installed.ok) {
    return err({ code: "piper_failed", detail: installed.error });
  }
  const word = testWord(voice.language);
  const spoken = await terminal.withProgress("Starting the voice", () =>
    deps.speak(voice.key, word),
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
        { value: "other", label: "Choose another voice" },
        { value: SILENT, label: "I hear nothing" },
      ],
      KEEP,
    );
    playback.stop();
    if (!heard.ok) {
      return heard;
    }
    if (heard.value !== SILENT) {
      return ok(heard.value === KEEP);
    }
    const next = await askWhenSilent(voice, spoken.value, deps);
    if (!next.ok) {
      return next;
    }
    if (next.value !== AGAIN) {
      return ok(false);
    }
  }
}

/** The sample on the site tells whether the voice or the player of the terminal is at fault. */
async function askWhenSilent(
  { sample }: Voice,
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
