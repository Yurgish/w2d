import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { Voice } from "@w2d/pronunciation-piper";
import type { Playback } from "#adapters/audio-player/playback.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { chooseSpeaker } from "./ask-speaker.ts";
import { findRecommended } from "./list/find-recommended.ts";
import type { PiperDeps, SpeakerChoice } from "./piper.types.ts";

const USE = "use";
const LISTEN = "listen";
const STOP = "stop";
const CANCEL = "cancel";

/** The speaker to try first, the last one heard; `undefined` to go back. Any answer stops the sample. */
export async function askVoiceAction(
  voice: Voice,
  suggested: number,
  deps: PiperDeps,
): Promise<Result<SpeakerChoice | undefined, CliError>> {
  const { terminal } = deps;
  const recommended = findRecommended(voice)?.speakers ?? [];
  let speaker = suggested;
  let isHeard = false;
  let sample: Playback | undefined;
  for (;;) {
    const listen =
      sample === undefined
        ? { value: LISTEN, label: "Listen to its sample first" }
        : { value: STOP, label: "Stop the sample" };
    const action = await terminal.select(
      voice.key,
      [
        { value: USE, label: "Use this voice" },
        ...(voice.speakers === undefined ? [] : [listen]),
        { value: "back", label: "Back to the list" },
        { value: CANCEL, label: "Cancel" },
      ],
      USE,
    );
    sample?.stop();
    sample = undefined;
    if (!action.ok) {
      return action;
    }
    if (action.value === CANCEL) {
      return err({ code: "cancelled" });
    }
    if (action.value === STOP) {
      continue;
    }
    if (action.value !== LISTEN) {
      return ok(action.value === USE ? { speaker, isHeard } : undefined);
    }
    const names = voice.speakers?.map(({ name }) => name) ?? [];
    if (names.length > 1) {
      const asked = await chooseSpeaker(names, recommended, speaker, !isHeard, terminal);
      if (!asked.ok) {
        return asked;
      }
      speaker = asked.value;
    }
    const played = await deps.playSample(voice, speaker);
    if (played.ok) {
      sample = played.value;
      isHeard = true;
    } else {
      terminal.warn(`Cannot play the sample: ${played.error}`);
    }
  }
}
