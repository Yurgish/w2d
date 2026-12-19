import type { AnkiError } from "@w2d/anki";
import type { CliError } from "../shared/cli-error.types.ts";

export function describeAnkiError({ code, message }: AnkiError): CliError {
  const hints: Partial<Record<AnkiError["code"], string>> = {
    unavailable: "Open Anki and check that the AnkiConnect add-on is installed",
    unauthorized: "Set the AnkiConnect key in the W2D_ANKI_API_KEY environment variable",
  };
  const hint = hints[code];
  return { code: "anki", message: hint ? `${message}\n${hint}` : message };
}
