import type { WordSource } from "@w2d/core";
import { primaryLanguage } from "@w2d/core";
import { createWikimediaSource } from "@w2d/pronunciation-wikimedia";
import type { Config } from "#adapters/config-file/config.schema.ts";
import type { SourceName } from "#adapters/config-file/source-name.schema.ts";
import { wikimediaUserAgent } from "./wikimedia-user-agent.ts";

type Factories = Readonly<Record<SourceName, () => WordSource>>;

/** A list for `en-GB` wins over a list for `en`, and both win over the common one. */
export function createSources(
  pronunciation: Config["pronunciation"],
  language: string,
  installId: string | undefined,
): WordSource[] {
  const { sources, sourcesByLanguage, wikimedia } = pronunciation;
  const factories: Factories = {
    wikimedia: () =>
      createWikimediaSource({ userAgent: wikimediaUserAgent(installId, wikimedia.contact) }),
  };
  const names =
    sourcesByLanguage[language] ?? sourcesByLanguage[primaryLanguage(language)] ?? sources;
  return names.map((name) => factories[name]());
}
