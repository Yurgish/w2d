import type { AnalyzePrompt } from "@w2d/core";
import { writeRequest } from "../shared/write-request.ts";
import { ANALYZE_SYSTEM_PROMPT } from "./analyze-system-prompt.ts";

export const analyzePrompt: AnalyzePrompt = {
  build: (request, problem) => ({
    system: ANALYZE_SYSTEM_PROMPT,
    prompt: writeRequest(request, problem),
  }),
};
