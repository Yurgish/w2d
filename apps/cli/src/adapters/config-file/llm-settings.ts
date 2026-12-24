import type { ProviderId } from "@w2d/llm-openai-compatible";
import { section } from "./section.ts";

interface ChosenModel {
  readonly provider: ProviderId;
  readonly model: string;
  /** The model of the preset. */
  readonly defaultModel: string;
}

/** The default model is not written, so a better default reaches the user later. */
export function withProvider(
  file: Record<string, unknown>,
  { provider, model, defaultModel }: ChosenModel,
): Record<string, unknown> {
  const { model: _previous, ...llm } = section(file.llm);
  return { ...file, llm: { ...llm, provider, ...(model !== defaultModel && { model }) } };
}
