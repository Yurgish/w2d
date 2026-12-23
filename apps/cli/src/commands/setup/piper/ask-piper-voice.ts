import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { Voice } from "@w2d/pronunciation-piper";
import type { Playback } from "#adapters/audio-player/playback.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { describeVoice } from "./describe-voice.ts";
import { orderVoices } from "./order-voices.ts";
import type { PiperDeps } from "./piper.types.ts";
import { tryVoice } from "./try-voice.ts";

const SITE = "site";
const USE = "use";
const LISTEN = "listen";
const STOP = "stop";

/** Returns the key of the voice that the user heard and kept. */
export async function askPiperVoice(
  learningLang: string,
  current: string | undefined,
  deps: PiperDeps,
): Promise<Result<string, CliError>> {
  const voices = await findVoices(learningLang, deps);
  if (!voices.ok) {
    return voices;
  }
  const { terminal } = deps;
  for (;;) {
    const chosen = await terminal.select(
      "Which voice should say the words that nobody recorded?",
      [
        ...voices.value.map((voice) => ({ value: voice.key, label: describeVoice(voice) })),
        { value: SITE, label: "Listen to all voices on the Piper site" },
      ],
      current,
    );
    if (!chosen.ok) {
      return chosen;
    }
    const voice = voices.value.find(({ key }) => key === chosen.value);
    if (voice === undefined) {
      deps.openPage(deps.samplesPage);
      continue;
    }
    const action = await askAction(voice, deps);
    if (!action.ok) {
      return action;
    }
    if (!action.value) {
      continue;
    }
    const verdict = await tryVoice(voice, deps);
    if (!verdict.ok) {
      return verdict;
    }
    if (verdict.value) {
      return ok(voice.key);
    }
  }
}

/** Without a terminal: installs the voice and checks that it speaks. */
export async function installPiperVoice(
  learningLang: string,
  key: string,
  deps: PiperDeps,
): Promise<Result<string, CliError>> {
  const voices = await findVoices(learningLang, deps);
  if (!voices.ok) {
    return voices;
  }
  const voice = voices.value.find((candidate) => candidate.key === key);
  if (voice === undefined) {
    return err({ code: "piper_unknown_voice", voice: key, language: learningLang });
  }
  const installed = await deps.install(voice);
  const spoken = installed.ok ? await deps.speak(key, "test") : installed;
  return spoken.ok ? ok(key) : err({ code: "piper_failed", detail: spoken.error });
}

async function findVoices(
  learningLang: string,
  deps: PiperDeps,
): Promise<Result<readonly Voice[], CliError>> {
  if (!deps.isSupported) {
    return err({ code: "piper_unsupported" });
  }
  const all = await deps.terminal.withProgress("Getting the list of voices", () =>
    deps.listVoices(),
  );
  if (!all.ok) {
    return err({ code: "piper_failed", detail: all.error });
  }
  const voices = orderVoices(all.value, learningLang);
  return voices.length > 0 ? ok(voices) : err({ code: "piper_no_voices", language: learningLang });
}

/** `true` to try the voice, `false` to go back to the list. Any answer stops the sample. */
async function askAction(voice: Voice, deps: PiperDeps): Promise<Result<boolean, CliError>> {
  let sample: Playback | undefined;
  for (;;) {
    const listen =
      sample === undefined
        ? { value: LISTEN, label: "Listen to its sample first" }
        : { value: STOP, label: "Stop the sample" };
    const action = await deps.terminal.select(
      voice.key,
      [
        { value: USE, label: "Use this voice" },
        ...(voice.sample === undefined ? [] : [listen]),
        { value: "back", label: "Back to the list" },
      ],
      USE,
    );
    sample?.stop();
    sample = undefined;
    if (!action.ok) {
      return action;
    }
    if (action.value === STOP) {
      continue;
    }
    if (action.value !== LISTEN) {
      return ok(action.value === USE);
    }
    const played = await deps.playSample(voice);
    if (played.ok) {
      sample = played.value;
    } else {
      deps.terminal.warn(`Cannot play the sample: ${played.error}`);
    }
  }
}
