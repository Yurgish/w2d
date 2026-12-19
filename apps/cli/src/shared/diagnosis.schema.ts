import { ProviderId } from "@w2d/llm-openai-compatible";
import { z } from "zod";

/** What the provider, Anki, or the terminal said itself. Never has API keys. */
const detail = z.string();
const provider = ProviderId;

/** Why a word was not added, as it was at that moment. The log keeps it, `present/` explains it. */
export const Diagnosis = z.discriminatedUnion("code", [
  z.object({ code: z.literal("anki_not_installed"), detail }),
  z.object({ code: z.literal("anki_connect_missing"), detail }),
  z.object({
    code: z.literal("anki_unavailable"),
    url: z.string(),
    /** Anki on this computer, where both it and AnkiConnect are installed. */
    isLocal: z.boolean(),
    detail,
  }),
  z.object({ code: z.literal("anki_unauthorized"), detail }),
  z.object({ code: z.enum(["duplicate", "note_type_mismatch", "rejected"]), detail }),

  z.object({
    code: z.literal("llm_unauthorized"),
    provider,
    keyFrom: z.enum(["environment", "keychain"]).optional(),
    detail,
  }),
  z.object({ code: z.literal("llm_rate_limited"), provider, detail }),
  z.object({ code: z.literal("llm_invalid_response"), provider, detail }),
  /** The provider does not answer at all. */
  z.object({
    code: z.literal("llm_no_answer"),
    provider,
    baseUrl: z.string(),
    isLocal: z.boolean(),
    detail,
  }),
  z.object({
    code: z.literal("llm_model_missing"),
    provider,
    model: z.string(),
    isLocal: z.boolean(),
    detail,
  }),
  /** The provider works and has the model, but could not answer this time. */
  z.object({ code: z.literal("llm_unavailable"), provider, detail }),
  z.object({ code: z.literal("wrong_answer"), detail }),

  z.object({ code: z.enum(["not_found", "unclear"]), text: z.string() }),
  z.object({
    code: z.literal("wrong_language"),
    detected: z.string(),
    learning: z.array(z.string()).readonly(),
  }),
  z.object({ code: z.enum(["empty_input", "skipped"]) }),
  z.object({ code: z.enum(["cancelled", "unanswered", "unexpected"]), detail }),
]);
export type Diagnosis = z.infer<typeof Diagnosis>;
