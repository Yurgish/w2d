import { primaryLanguage } from "@w2d/core";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { section } from "#adapters/config-file/section.ts";
import type { SourceName } from "./source-name.schema.ts";

/** A list for `en-GB` wins over a list for `en`, and both win over the common one. */
export function sourcesFor(
  { sources, sourcesByLanguage }: Config["pronunciation"],
  language: string,
): SourceName[] {
  return sourcesByLanguage[language] ?? sourcesByLanguage[primaryLanguage(language)] ?? sources;
}

/** Changes the list that `language` uses, so its own list is not hidden by the common one. */
export function withSources(
  file: Record<string, unknown>,
  language: string,
  list: readonly SourceName[],
): Record<string, unknown> {
  const pronunciation = section(file.pronunciation);
  const byLanguage = section(pronunciation.sourcesByLanguage);
  const own = [language, primaryLanguage(language)].find((key) => key in byLanguage);
  return {
    ...file,
    pronunciation:
      own === undefined
        ? { ...pronunciation, sources: list }
        : { ...pronunciation, sourcesByLanguage: { ...byLanguage, [own]: list } },
  };
}
