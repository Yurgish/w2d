import { primaryLanguage } from "@w2d/core";
import type { Config } from "./config.schema.ts";

type ConfigJson = Record<string, unknown>;

/** A voice for `en-GB` wins over one for `en`. */
export function piperVoice(
  { piper }: Config["pronunciation"],
  language: string,
): string | undefined {
  return piper.voices[language] ?? piper.voices[primaryLanguage(language)];
}

/** The voice says the words of `language`, after the other sources. */
export function withPiperVoice(file: ConfigJson, language: string, voice: string): ConfigJson {
  const pronunciation = section(file.pronunciation);
  const piper = section(pronunciation.piper);
  const sources =
    pronunciation.sources === undefined ? ["wikimedia"] : names(pronunciation.sources);
  return {
    ...file,
    pronunciation: {
      ...pronunciation,
      sources: sources.includes("piper") ? sources : [...sources, "piper"],
      piper: { ...piper, voices: { ...section(piper.voices), [language]: voice } },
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

function section(value: unknown): ConfigJson {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? { ...value } : {};
}
