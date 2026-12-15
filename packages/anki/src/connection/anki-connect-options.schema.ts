import { z } from "zod";

/** Settings without secrets, safe to keep in a config file. */
export const AnkiConnectOptions = z.object({
  url: z.url({ protocol: /^https?$/ }).default("http://127.0.0.1:8765"),
  /** Created when missing. `::` separates nested decks. */
  deck: z.string().min(1).default("words2deck"),
  timeoutMs: z.number().int().positive().default(10_000),
});
export type AnkiConnectOptions = z.input<typeof AnkiConnectOptions>;
