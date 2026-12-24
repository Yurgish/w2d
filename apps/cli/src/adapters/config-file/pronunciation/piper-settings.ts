import { primaryLanguage } from "@w2d/core";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { section } from "#adapters/config-file/section.ts";
import type { PiperVoice } from "./piper-voice.schema.ts";

type ConfigJson = Record<string, unknown>;

/** A voice for `en-GB` wins over one for `en`. */
export function piperVoice(
  { piper }: Config["pronunciation"],
  language: string,
): PiperVoice | undefined {
  return piper.voices[language] ?? piper.voices[primaryLanguage(language)];
}

/** The voices that some language still uses, so their files have to stay. */
export function usedVoices({ piper }: Config["pronunciation"]): string[] {
  return Object.values(piper.voices).map(({ voice }) => voice);
}

/** The voice says the words of `language`, after the other sources. */
export function withPiperVoice(file: ConfigJson, language: string, choice: PiperVoice): ConfigJson {
  const withChoice = withVoice(file, language, choice);
  const pronunciation = section(withChoice.pronunciation);
  const sources =
    pronunciation.sources === undefined ? ["wikimedia"] : names(pronunciation.sources);
  return {
    ...withChoice,
    pronunciation: {
      ...pronunciation,
      sources: sources.includes("piper") ? sources : [...sources, "piper"],
    },
  };
}

/** Only the voice of `language`; whether it is used is up to the sources. */
export function withVoice(file: ConfigJson, language: string, choice: PiperVoice): ConfigJson {
  const pronunciation = section(file.pronunciation);
  const piper = section(pronunciation.piper);
  const voices = section(piper.voices);
  return {
    ...file,
    pronunciation: {
      ...pronunciation,
      piper: {
        ...piper,
        voices: { ...voices, [language]: choice.speaker === 0 ? choice.voice : choice },
      },
    },
  };
}

/** Keeps the chosen voices, so turning it on again needs no download. */
export function withoutPiper(file: ConfigJson): ConfigJson {
  if (file.pronunciation === undefined) {
    return file;
  }
  const { sources, sourcesByLanguage, ...pronunciation } = section(file.pronunciation);
  const lists = Object.entries(section(sourcesByLanguage)).map(
    ([language, list]): [string, string[]] => [language, withoutName(list)],
  );
  return {
    ...file,
    pronunciation: {
      ...pronunciation,
      ...(sources !== undefined && { sources: withoutName(sources) }),
      ...(sourcesByLanguage !== undefined && { sourcesByLanguage: Object.fromEntries(lists) }),
    },
  };
}

function withoutName(list: unknown): string[] {
  return names(list).filter((name) => name !== "piper");
}

/** The file is checked after the change, so a broken list is only not carried over. */
function names(list: unknown): string[] {
  if (!Array.isArray(list)) {
    return [];
  }
  return list.filter((name): name is string => typeof name === "string");
}
