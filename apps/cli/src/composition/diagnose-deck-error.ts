import { existsSync } from "node:fs";
import { join } from "node:path";
import type { DeckError } from "@w2d/core";
import type { AnkiSystem } from "@w2d/deck-anki-connect";
import { ANKI_CONNECT_CODE, ankiDataFolders } from "@w2d/deck-anki-connect";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";

const LOCAL_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]"]);

/** A closed Anki and a missing one give the same error, so this looks at the files of Anki. */
export function diagnoseDeckError(
  { code, message: detail }: DeckError,
  url: string,
  system: AnkiSystem,
): Diagnosis {
  switch (code) {
    case "unauthorized":
      return { code: "anki_unauthorized", detail };
    case "duplicate":
    case "note_type_mismatch":
    case "rejected":
      return { code, detail };
    case "unavailable":
      break;
  }
  if (!LOCAL_HOSTS.has(new URL(url).hostname)) {
    return { code: "anki_unavailable", url, isLocal: false, detail };
  }

  // Not certain: Anki can be started with another data folder.
  const folders = ankiDataFolders(system).filter((folder) => existsSync(folder));
  if (folders.length === 0) {
    return { code: "anki_not_installed", detail };
  }
  return folders.some((folder) => existsSync(join(folder, "addons21", ANKI_CONNECT_CODE)))
    ? { code: "anki_unavailable", url, isLocal: true, detail }
    : { code: "anki_connect_missing", detail };
}
