import type { DeckError } from "@w2d/core";
import type { CliError } from "#shared/cli-error.types.ts";

export function describeDeckError({ code, message }: DeckError): CliError {
  const hints: Partial<Record<DeckError["code"], string>> = {
    unavailable: "Open Anki and check that the AnkiConnect add-on is installed",
    unauthorized: "Set the AnkiConnect key in the W2D_ANKI_API_KEY environment variable",
  };
  const hint = hints[code];
  return { code: "anki", message: hint ? `${message}\n${hint}` : message };
}
