export { Analysis, EntryType, PartOfSpeech, Register, Sense } from "./analysis/analysis.ts";
export { type InputError, LookupInput, normalizeInput } from "./input/input.ts";
export type { LlmError, LlmProvider, StructuredRequest } from "./ports/llm-provider.ts";
export { err, ok, type Result } from "./shared/result.ts";
