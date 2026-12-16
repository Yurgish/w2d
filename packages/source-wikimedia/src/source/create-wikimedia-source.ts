import type { Pronunciation, WordSource } from "@w2d/core";
import { ok } from "@w2d/core";
import { createWikimediaClient } from "../api/create-wikimedia-client.ts";
import { findOnCommons } from "../commons/find-on-commons.ts";
import { loadFromCommons } from "../commons/load-from-commons.ts";
import { findOnWiktionary } from "../wiktionary/find-on-wiktionary.ts";
import type { WikimediaDeps } from "./create-wikimedia-source.types.ts";
import { WikimediaOptions } from "./wikimedia-options.schema.ts";

const UNKNOWN: Pronunciation = { partsOfSpeech: [], transcriptions: [], recordings: [] };

/** Transcriptions and recordings from Wiktionary, and recordings from Wikimedia Commons. */
export function createWikimediaSource(
  options: WikimediaOptions,
  deps: WikimediaDeps = {},
): WordSource {
  const connection = { ...WikimediaOptions.parse(options), ...deps };

  return {
    name: "wikimedia",

    async findWord(query) {
      const client = createWikimediaClient(connection);
      const described = await findOnWiktionary(client, query);
      if (!described.ok) {
        return described;
      }
      const pronunciations = described.value;
      const [pronunciation = UNKNOWN, ...others] = pronunciations;
      // A file name does not tell which of several pronunciations it is.
      if (others.length > 0 || pronunciation.recordings.length > 0) {
        return ok({ pronunciations, isComplete: true });
      }

      const recordings = await findOnCommons(client, query);
      if (!recordings.ok) {
        return ok({ pronunciations, isComplete: false });
      }
      if (recordings.value.length === 0) {
        return ok(pronunciations.length > 0 ? { pronunciations, isComplete: true } : null);
      }
      return ok({
        pronunciations: [{ ...pronunciation, recordings: recordings.value }],
        isComplete: true,
      });
    },

    loadRecording: ({ id }) => loadFromCommons(createWikimediaClient(connection), id),
  };
}
