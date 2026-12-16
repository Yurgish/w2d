import type { MatchPrompt } from "@w2d/core";
import { writeRequest } from "../shared/write-request.ts";
import { MATCH_SYSTEM_PROMPT } from "./match-system-prompt.ts";

export const matchPrompt: MatchPrompt = {
  build: (request, problem) => ({
    system: MATCH_SYSTEM_PROMPT,
    prompt: writeRequest(request, problem),
  }),
};
