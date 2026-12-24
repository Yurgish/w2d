import type { ProviderId } from "@w2d/llm-openai-compatible";

/** Without both, the user is asked; with either, nothing is asked or checked. */
export interface ModelRequest {
  /** Without it, the default model of the provider. */
  readonly model: string | undefined;
  /** Without it, the provider in use. */
  readonly provider: ProviderId | undefined;
}
