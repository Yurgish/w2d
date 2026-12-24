import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { Voice } from "@w2d/pronunciation-piper";
import type { PiperVoice } from "#adapters/config-file/pronunciation/piper-voice.schema.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { askVoiceAction } from "./ask-voice-action.ts";
import { findRecommended } from "./list/find-recommended.ts";
import { orderVoices } from "./list/order-voices.ts";
import { pickVoice } from "./list/pick-voice.ts";
import type { PiperDeps } from "./piper.types.ts";
import { tryVoice } from "./try-voice.ts";

/** Returns the voice and the speaker that the user heard and kept. */
export async function askPiperVoice(
  learningLang: string,
  current: PiperVoice | undefined,
  deps: PiperDeps,
): Promise<Result<PiperVoice, CliError>> {
  const voices = await findVoices(learningLang, deps);
  if (!voices.ok) {
    return voices;
  }
  for (;;) {
    const voice = await pickVoice(voices.value, current?.voice, deps.terminal, () =>
      deps.openPage(deps.samplesPage),
    );
    if (!voice.ok) {
      return voice;
    }
    const { key } = voice.value;
    const suggested =
      current?.voice === key
        ? current.speaker
        : (findRecommended(voice.value)?.speakers?.[0]?.number ?? 0);
    const action = await askVoiceAction(voice.value, suggested, deps);
    if (!action.ok) {
      return action;
    }
    if (action.value === undefined) {
      continue;
    }
    const verdict = await tryVoice(voice.value, action.value, deps);
    if (!verdict.ok) {
      return verdict;
    }
    if (verdict.value !== undefined) {
      return ok({ voice: key, speaker: verdict.value });
    }
  }
}

/** Without a terminal: installs the voice and checks that the speaker says a word. */
export async function installPiperVoice(
  learningLang: string,
  { voice: key, speaker }: PiperVoice,
  deps: PiperDeps,
): Promise<Result<PiperVoice, CliError>> {
  const voices = await findVoices(learningLang, deps);
  if (!voices.ok) {
    return voices;
  }
  const voice = voices.value.find((candidate) => candidate.key === key);
  if (voice === undefined) {
    return err({ code: "piper_unknown_voice", voice: key, language: learningLang });
  }
  const installed = await deps.install(voice);
  if (!installed.ok) {
    return err({ code: "piper_failed", detail: installed.error });
  }
  const { length } = await deps.listSpeakers(key);
  if (speaker >= length) {
    return err({ code: "piper_unknown_speaker", voice: key, speakers: length });
  }
  const spoken = await deps.speak({ voice: key, speaker }, "test");
  return spoken.ok
    ? ok({ voice: key, speaker })
    : err({ code: "piper_failed", detail: spoken.error });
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
