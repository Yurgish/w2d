import type { ProviderId } from "@w2d/llm-openai-compatible";
import type { SourceName } from "#adapters/config-file/pronunciation/source-name.schema.ts";

/** What a `config` command changed. */
export type ConfigOutcome =
  | { readonly kind: "model"; readonly provider: ProviderId; readonly model: string }
  | { readonly kind: "deck"; readonly deck: string }
  | { readonly kind: "audio"; readonly sources: readonly SourceName[] }
  | {
      readonly kind: "piper_voice";
      readonly choice: { readonly voice: string; readonly speaker: number };
      readonly language: string;
    }
  | { readonly kind: "piper_off" | "piper_removed"; readonly folder: string };
