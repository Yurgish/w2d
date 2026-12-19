import type { Result } from "@w2d/core";
import { z } from "zod";
import type { AnkiDeps } from "../deck/open-deck.types.ts";
import { AnkiConnectOptions } from "./anki-connect-options.schema.ts";
import { callAnki } from "./call-anki.ts";
import type { AnkiError } from "./call-anki.types.ts";

/** Returns the version of the API. Changes nothing in Anki. */
export async function checkAnki(
  options: AnkiConnectOptions = {},
  deps: AnkiDeps = {},
): Promise<Result<number, AnkiError>> {
  const { url, timeoutMs } = AnkiConnectOptions.parse(options);
  return callAnki({ url, timeoutMs, ...deps }, "version", {}, z.number());
}
