import type { AnalyzePrompt } from "@w2d/core";
import { ANALYZE_SYSTEM_PROMPT } from "./analyze-system-prompt.ts";

export const analyzePrompt: AnalyzePrompt = {
  build(request, problem) {
    const prompt = JSON.stringify(request, null, 2);
    return {
      system: ANALYZE_SYSTEM_PROMPT,
      prompt:
        problem === undefined
          ? prompt
          : `${prompt}\n\nYour previous answer was rejected:\n${problem}\nAnswer again and fix this.`,
    };
  },
};
