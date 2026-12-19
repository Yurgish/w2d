import { z } from "zod";

const ServerError = z.object({ error: z.object({ message: z.string() }) });
/** Gemini wraps the usual error in an array, which the AI SDK cannot read. */
const ErrorBody = z.union([ServerError, z.tuple([ServerError], z.unknown())]);

export function readServerMessage(body: string | undefined): string | undefined {
  try {
    const parsed = ErrorBody.safeParse(JSON.parse(body ?? ""));
    if (!parsed.success) {
      return undefined;
    }
    const { error } = Array.isArray(parsed.data) ? parsed.data[0] : parsed.data;
    return error.message;
  } catch {
    return undefined;
  }
}
