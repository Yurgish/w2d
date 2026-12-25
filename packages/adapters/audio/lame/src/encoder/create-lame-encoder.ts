import type { AudioEncoder } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { readWav } from "#wav/read-wav.ts";
import { encodeMp3 } from "./encode-mp3.ts";

/** Enough for a voice, and a word stays a few kilobytes. */
const SPEECH_KBPS = 48;

export function createLameEncoder(): AudioEncoder {
  return {
    extension: "mp3",
    async encode(file) {
      if (file.extension !== "wav") {
        return err({ code: "unsupported", message: `cannot read .${file.extension}` });
      }
      const audio = readWav(file.data);
      if (!audio.ok) {
        return err({ code: "unsupported", message: audio.error });
      }
      try {
        return ok({ ...file, data: encodeMp3(audio.value, SPEECH_KBPS), extension: "mp3" });
      } catch (error) {
        return err({ code: "failed", message: String(error) });
      }
    },
  };
}
