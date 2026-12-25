import type { WordSource } from "@w2d/core";
import { createPiperSource, isEngineInstalled, isVoiceInstalled } from "@w2d/pronunciation-piper";
import { createWikimediaSource } from "@w2d/pronunciation-wikimedia";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { piperVoice } from "#adapters/config-file/pronunciation/piper-settings.ts";
import type { SourceName } from "#adapters/config-file/pronunciation/source-name.schema.ts";
import { sourcesFor } from "#adapters/config-file/pronunciation/source-settings.ts";
import { wikimediaUserAgent } from "./wikimedia-user-agent.ts";

export interface SourcePlaces {
  readonly installId: string | undefined;
  readonly piperFolder: string;
}

export interface CreatedSources {
  readonly sources: WordSource[];
  /** Chosen in the settings, but not installed: `add` does not download anything. */
  readonly notReady: SourceName[];
}

export function createSources(
  pronunciation: Config["pronunciation"],
  language: string,
  { installId, piperFolder }: SourcePlaces,
): CreatedSources {
  const { wikimedia } = pronunciation;
  const voice = piperVoice(pronunciation, language);
  const factories: Readonly<Record<SourceName, () => WordSource | undefined>> = {
    wikimedia: () =>
      createWikimediaSource({ userAgent: wikimediaUserAgent(installId, wikimedia.contact) }),
    piper: () =>
      voice !== undefined &&
      isEngineInstalled(piperFolder) &&
      isVoiceInstalled(piperFolder, voice.voice)
        ? createPiperSource({ folder: piperFolder, ...voice })
        : undefined,
  };
  const created = sourcesFor(pronunciation, language).map((name) => ({
    name,
    source: factories[name](),
  }));
  return {
    sources: created.flatMap(({ source }) => (source ? [source] : [])),
    notReady: created.flatMap(({ name, source }) => (source ? [] : [name])),
  };
}
