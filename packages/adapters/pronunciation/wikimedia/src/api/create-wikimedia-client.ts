import type { Result, WordSourceError } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { z } from "zod";
import type { WikimediaClient, WikimediaClientOptions } from "./wikimedia-client.types.ts";

const DEFAULT_PAUSE_MS = 1000;
/** The user is waiting for the word: it is better to give up than to wait longer. */
const MAX_PAUSE_MS = 2000;

const Failure = z.object({ error: z.object({ code: z.string(), info: z.string() }) });

export function createWikimediaClient({
  userAgent,
  timeoutMs,
  fetch = globalThis.fetch,
}: WikimediaClientOptions): WikimediaClient {
  const signal = AbortSignal.timeout(timeoutMs);

  async function request<T>(
    url: string,
    read: (response: Response) => Promise<T>,
  ): Promise<Result<T, WordSourceError>> {
    try {
      const init = { headers: { "User-Agent": userAgent }, signal };
      let response = await fetch(url, init);
      const pauseMs = retryPause(response);
      if (pauseMs !== undefined) {
        await new Promise((resolve) => {
          setTimeout(resolve, pauseMs);
        });
        response = await fetch(url, init);
      }
      if (!response.ok) {
        const code = response.status === 429 ? "rate_limited" : "unavailable";
        return err({ code, message: `Wikimedia answered with HTTP ${response.status}` });
      }
      return ok(await read(response));
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      return err({ code: "unavailable", message: `No answer from Wikimedia: ${reason}` });
    }
  }

  return {
    async query(site, params, schema) {
      const search = new URLSearchParams({ ...params, format: "json", formatversion: "2" });
      const body = await request(`https://${site}/w/api.php?${search}`, (response) =>
        response.json(),
      );
      if (!body.ok) {
        return body;
      }

      const failure = Failure.safeParse(body.value);
      if (failure.success) {
        const { code, info } = failure.data.error;
        return code === "missingtitle" ? ok(null) : err({ code: "unavailable", message: info });
      }
      const parsed = schema.safeParse(body.value);
      return parsed.success
        ? ok(parsed.data)
        : err({ code: "invalid_response", message: z.prettifyError(parsed.error) });
    },

    download: (url) =>
      request(url, async (response) => new Uint8Array(await response.arrayBuffer())),
  };
}

function retryPause({ status, headers }: Response): number | undefined {
  if (status !== 429 && status !== 503) {
    return undefined;
  }
  const seconds = Number(headers.get("Retry-After"));
  const pauseMs = seconds > 0 ? seconds * 1000 : DEFAULT_PAUSE_MS;
  return pauseMs <= MAX_PAUSE_MS ? pauseMs : undefined;
}
