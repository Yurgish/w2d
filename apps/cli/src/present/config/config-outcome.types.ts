import type { ProviderId } from "@w2d/llm-openai-compatible";
import type { SourceName } from "#adapters/config-file/pronunciation/source-name.schema.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";

/** What happened to the look of the cards in Anki. */
export type CardsResult =
  /**
   * - `missing`: there are no cards of this language yet;
   * - `edited`: the user changed them in Anki, and nobody asked whether to replace them;
   * - `kept`: the user was asked and keeps them;
   * - `newer`: they are from a newer version of the program.
   */
  | { readonly state: "updated" | "current" | "missing" | "edited" | "kept" | "newer" }
  /** With `isAsSettings` false, common settings or styles have changed since the backup. */
  | { readonly state: "restored"; readonly isAsSettings: boolean }
  | {
      readonly state: "failed";
      readonly during: "apply" | "undo";
      readonly diagnosis: Diagnosis;
    };

/** What a `config` command changed. */
export type ConfigOutcome =
  | { readonly kind: "model"; readonly provider: ProviderId; readonly model: string }
  | { readonly kind: "deck"; readonly deck: string }
  | { readonly kind: "cards"; readonly noteType: string; readonly result: CardsResult }
  | { readonly kind: "audio"; readonly sources: readonly SourceName[] }
  | {
      readonly kind: "piper_voice";
      readonly choice: { readonly voice: string; readonly speaker: number };
      readonly language: string;
    }
  | { readonly kind: "piper_off" | "piper_removed"; readonly folder: string };
