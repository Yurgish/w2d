import { z } from "zod";

/** Settings without secrets, safe to keep in a config file. */
export const OpenAiCompatibleOptions = z.object({
  /** For example `http://localhost:11434/v1` for Ollama. */
  baseUrl: z.url({ protocol: /^https?$/ }),
  model: z.string().min(1),
  /** Local models can be slow, so the default is generous. */
  timeoutMs: z.number().int().positive().default(120_000),
});
export type OpenAiCompatibleOptions = z.input<typeof OpenAiCompatibleOptions>;
