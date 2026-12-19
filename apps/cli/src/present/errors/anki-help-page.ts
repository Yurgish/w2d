import { ankiPages } from "@w2d/deck-anki-connect";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";

/** A web page that helps to fix the problem, if there is one. */
export function ankiHelpPage({ code }: Diagnosis): string | undefined {
  switch (code) {
    case "anki_not_installed":
      return ankiPages.download;
    case "anki_connect_missing":
      return ankiPages.ankiConnect;
    default:
      return undefined;
  }
}
