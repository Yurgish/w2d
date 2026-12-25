import type { WordSource } from "@w2d/core";
import { err, ok, primaryLanguage } from "@w2d/core";
import type { OfflineTts } from "#engine/engine.types.ts";
import { loadEngine } from "#engine/load-engine.ts";
import type { InstalledVoice } from "#installed/installed-voice.types.ts";
import { readVoice } from "#installed/read-voice.ts";
import { parseVoiceKey } from "#voices/parse-voice-key.ts";
import { encodeWav } from "./encode-wav.ts";
import type { PiperOptions } from "./piper-options.types.ts";

/** Says any word, so it is asked only after the dictionaries. The engine starts at the first word. */
export function createPiperSource({ folder, voice, speaker }: PiperOptions): WordSource {
  const { language = "", region = "", name = "", quality = "" } = parseVoiceKey(voice) ?? {};
  const accent = {
    label: new Intl.DisplayNames(["en"], { type: "region" }).of(region) ?? region,
    regions: [region],
  };
  let started: Promise<{ tts: OfflineTts; installed: InstalledVoice }> | undefined;
  const start = async () => {
    const installed = await readVoice(folder, voice);
    if (installed === undefined) {
      throw new Error(`the voice ${voice} is not installed`);
    }
    if (speaker >= installed.speakers.length) {
      throw new Error(`the voice ${voice} has no speaker ${speaker}`);
    }
    const { model, tokens, espeakData } = installed;
    const tts = await loadEngine(folder).OfflineTts.createAsync({
      model: { vits: { model, tokens, dataDir: espeakData }, numThreads: 1 },
      maxNumSentences: 1,
    });
    return { tts, installed };
  };

  return {
    name: "piper",
    async findWord({ lemma, language: wanted }) {
      if (primaryLanguage(wanted) !== language) {
        return ok(null);
      }
      const recording = { id: lemma, accent, synthetic: true };
      return ok({
        pronunciations: [{ partsOfSpeech: [], transcriptions: [], recordings: [recording] }],
        isComplete: true,
      });
    },
    async loadRecording({ id }) {
      try {
        started ??= start();
        const { tts, installed } = await started;
        const { samples, sampleRate } = await tts.generateAsync({
          text: id,
          sid: speaker,
          speed: 1,
        });
        return ok({
          data: encodeWav(samples, sampleRate),
          extension: "wav",
          author: speaker === 0 ? voice : `${voice}, speaker ${speaker}`,
          license: installed.license,
          pageUrl: `https://huggingface.co/rhasspy/piper-voices/tree/main/${language}/${language}_${region}/${name}/${quality}`,
          synthetic: true,
        });
      } catch (error) {
        started = undefined;
        return err({ code: "unavailable", message: `Piper: ${String(error)}` });
      }
    },
  };
}
