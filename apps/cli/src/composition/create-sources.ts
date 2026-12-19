import type { WordSource } from "@w2d/core";
import { primaryLanguage } from "@w2d/core";
import { createWikimediaSource } from "@w2d/pronunciation-wikimedia";
import type { Config } from "#adapters/config-file/config.schema.ts";
import type { SourceName } from "#adapters/config-file/source-name.schema.ts";
import { version } from "#shared/version.ts";

/** Wikimedia blocks programs that do not say how to contact their authors. */
const USER_AGENT = `words2deck/${version} (https://github.com/Yurgish/w2d)`;

const factories: Readonly<Record<SourceName, () => WordSource>> = {
  wikimedia: () => createWikimediaSource({ userAgent: USER_AGENT }),
};

/** A list for `en-GB` wins over a list for `en`, and both win over the common one. */
export function createSources(
  { sources, sourcesByLanguage }: Config["pronunciation"],
  language: string,
): WordSource[] {
  const names =
    sourcesByLanguage[language] ?? sourcesByLanguage[primaryLanguage(language)] ?? sources;
  return names.map((name) => factories[name]());
}
