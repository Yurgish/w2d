import { z } from "zod";

export const SandboxPart = z.enum(["config", "history", "log", "deck"]);
export type SandboxPart = z.infer<typeof SandboxPart>;
