import type { FormatPrompt } from "@w2d/core";
import { writeRequest } from "#shared/write-request.ts";
import { FORMAT_SYSTEM_PROMPT } from "./format-system-prompt.ts";

export const formatPrompt: FormatPrompt = {
  build: (request, problem) => ({
    system: FORMAT_SYSTEM_PROMPT,
    prompt: writeRequest(request, problem),
  }),
};
