import { existsSync } from "node:fs";
import { join } from "node:path";
import type { DeckError } from "@w2d/core";
import type { AnkiSystem } from "@w2d/deck-anki-connect";
import { ANKI_CONNECT_CODE, ankiDataFolders, ankiPages } from "@w2d/deck-anki-connect";
import type { AnkiHelp } from "./anki-help.types.ts";
import { describeDeckError } from "./describe-deck-error.ts";

const LOCAL_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]"]);

/** A closed Anki and a missing one give the same error, so this looks at the files of Anki. */
export function explainAnkiError(error: DeckError, url: string, system: AnkiSystem): AnkiHelp {
  if (error.code !== "unavailable" || !LOCAL_HOSTS.has(new URL(url).hostname)) {
    return { message: describeDeckError(error).message };
  }

  // Not certain: Anki can be started with another data folder.
  const folders = ankiDataFolders(system).filter((folder) => existsSync(folder));
  if (folders.length === 0) {
    return {
      message: `It looks like Anki is not installed, or was never opened.\nInstall it from ${ankiPages.download} and open it once`,
      page: ankiPages.download,
    };
  }
  if (!folders.some((folder) => existsSync(join(folder, "addons21", ANKI_CONNECT_CODE)))) {
    return {
      message: `It looks like Anki has no AnkiConnect add-on, which w2d needs.\nIn Anki open Tools → Add-ons → Get Add-ons, enter the code ${ANKI_CONNECT_CODE}, and restart Anki`,
      page: ankiPages.ankiConnect,
    };
  }
  return {
    message: `Anki does not answer at ${url}: open it.\nIf it is open, restart it and check that AnkiConnect is turned on in Tools → Add-ons`,
  };
}
