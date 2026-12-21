import type { APICallError } from "ai";
import { z } from "zod";

/** Gemini has no header; its body has a list of details, and one of them is the pause, e.g. "31s". */
const ErrorDetails = z.object({ error: z.object({ details: z.array(z.unknown()) }) });
const ErrorBody = z.union([ErrorDetails, z.tuple([ErrorDetails], z.unknown())]);
const RetryInfo = z.object({ retryDelay: z.string().regex(/^\d+(\.\d+)?s$/u) });

/** In milliseconds, if the server says when to try again. */
export function readRetryAfter({
  responseHeaders,
  responseBody,
}: APICallError): number | undefined {
  const seconds = Number(responseHeaders?.["retry-after"]) || readDelay(responseBody);
  return seconds ? Math.ceil(seconds * 1000) : undefined;
}

function readDelay(body: string | undefined): number | undefined {
  let json: unknown;
  try {
    json = JSON.parse(body ?? "");
  } catch {
    return undefined;
  }
  const parsed = ErrorBody.safeParse(json);
  if (!parsed.success) {
    return undefined;
  }
  const { error } = Array.isArray(parsed.data) ? parsed.data[0] : parsed.data;
  for (const detail of error.details) {
    const info = RetryInfo.safeParse(detail);
    if (info.success) {
      return Number.parseFloat(info.data.retryDelay);
    }
  }
  return undefined;
}
