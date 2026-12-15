import { err, ok, type Result } from "@w2d/core";
import { z } from "zod";
import type { AnkiConnection, AnkiError } from "./call-anki.types.ts";

/** The legacy API: unlike v1, it works with every version of the add-on. */
const API_VERSION = 6;

const Reply = z.object({ result: z.unknown(), error: z.string().nullable() });

/** Runs one AnkiConnect action and checks the shape of its result. */
export async function callAnki<T>(
  { url, timeoutMs, apiKey, fetch = globalThis.fetch }: AnkiConnection,
  action: string,
  params: Readonly<Record<string, unknown>>,
  resultSchema: z.ZodType<T>,
): Promise<Result<T, AnkiError>> {
  let body: unknown;
  try {
    const response = await fetch(url, {
      method: "POST",
      body: JSON.stringify({
        action,
        version: API_VERSION,
        params,
        ...(apiKey && { key: apiKey }),
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    body = await response.json();
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return err({ code: "unavailable", message: `No answer from AnkiConnect at ${url}: ${reason}` });
  }

  const reply = Reply.safeParse(body);
  if (!reply.success) {
    return err({ code: "unavailable", message: `The server at ${url} is not AnkiConnect` });
  }
  if (reply.data.error !== null) return err(toAnkiError(reply.data.error, apiKey));

  const result = resultSchema.safeParse(reply.data.result);
  return result.success
    ? ok(result.data)
    : err({ code: "rejected", message: `Unexpected result of "${action}"` });
}

/** AnkiConnect gives only a text, so the code has to be guessed from it. */
function toAnkiError(text: string, apiKey: string | undefined): AnkiError {
  const message = apiKey ? text.replaceAll(apiKey, "***") : text;
  if (/api key/iu.test(text)) return { code: "unauthorized", message };
  if (/duplicate/iu.test(text)) return { code: "duplicate", message };
  return { code: "rejected", message };
}
