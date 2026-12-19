import { z } from "zod";

export const ProviderId = z.enum(["gemini", "ollama"]);
export type ProviderId = z.infer<typeof ProviderId>;
