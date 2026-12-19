import type { Result, WordSourceError } from "@w2d/core";
import type { z } from "zod";

export type WikimediaSite = "en.wiktionary.org" | "commons.wikimedia.org";

/** Requests that share one time limit. */
export interface WikimediaClient {
  /** Returns `null` if there is no such page. */
  query<T>(
    site: WikimediaSite,
    params: Readonly<Record<string, string>>,
    schema: z.ZodType<T>,
  ): Promise<Result<T | null, WordSourceError>>;
  download(url: string): Promise<Result<Uint8Array, WordSourceError>>;
}

export interface WikimediaClientOptions {
  readonly userAgent: string;
  readonly timeoutMs: number;
  readonly fetch?: typeof globalThis.fetch | undefined;
}
