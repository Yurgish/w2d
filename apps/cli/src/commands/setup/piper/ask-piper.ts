import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { PiperVoice } from "#adapters/config-file/pronunciation/piper-voice.schema.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { askPiperVoice } from "./ask-piper-voice.ts";
import type { PiperDeps } from "./piper.types.ts";

const YES = "yes";

/** What setup does with the generated voice; `keep` leaves it as it was. */
export type PiperAnswer =
  { readonly kind: "voice"; readonly choice: PiperVoice } | { readonly kind: "off" | "keep" };

export interface PiperState {
  readonly isOn: boolean;
  readonly voice: PiperVoice | undefined;
}

/** A failed download does not stop setup: the other answers are worth saving. */
export async function askPiper(
  learningLang: string,
  { isOn, voice }: PiperState,
  deps: PiperDeps,
): Promise<Result<PiperAnswer, CliError>> {
  if (!deps.isSupported) {
    return ok({ kind: "keep" });
  }
  const wanted = await deps.terminal.select(
    "Should a voice program (Piper) say the words that nobody recorded? It downloads about 30 MB",
    [
      { value: "no", label: "No" },
      { value: YES, label: "Yes, choose a voice" },
    ],
    isOn ? YES : "no",
  );
  if (!wanted.ok) {
    return wanted;
  }
  if (wanted.value !== YES) {
    return ok({ kind: "off" });
  }
  const chosen = await askPiperVoice(learningLang, voice, deps);
  if (chosen.ok) {
    return ok({ kind: "voice", choice: chosen.value });
  }
  if (chosen.error.code !== "cancelled") {
    deps.terminal.warn(describeCliError(chosen.error));
  }
  return ok({ kind: "keep" });
}
