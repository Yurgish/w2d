import type { LlmProvider } from "@w2d/core";

export interface ChosenProvider {
  readonly llm: LlmProvider;
  readonly model: string;
  /** Pause between words. */
  readonly pauseMs: number;
}
