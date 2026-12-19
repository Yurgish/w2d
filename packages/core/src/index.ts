export { Analysis, EntryType } from "./analysis/analysis.schema.ts";
export { analyzeInput } from "./analysis/analyze-input.ts";
export type {
  AnalyzeDeps,
  AnalyzedInput,
  AnalyzeError,
  AnalyzePrompt,
  AnalyzeRequest,
} from "./analysis/analyze-input.types.ts";
export { PartOfSpeech, Register, Sense } from "./analysis/sense.schema.ts";
export { splitByTarget } from "./analysis/split-by-target.ts";
export type { TextSegment } from "./analysis/split-by-target.types.ts";
export { LookupInput } from "./input/lookup-input.schema.ts";
export { normalizeInput } from "./input/normalize-input.ts";
export type { InputError } from "./input/normalize-input.types.ts";
export type { LlmError, LlmProvider, StructuredRequest } from "./ports/llm-provider.port.ts";
export type { SecretError, SecretStore } from "./ports/secret-store.port.ts";
export type {
  Accent,
  AudioFile,
  Pronunciation,
  Recording,
  Transcription,
  WordEntry,
  WordQuery,
  WordSource,
  WordSourceError,
} from "./ports/word-source.port.ts";
export { lemmaLanguage } from "./profile/lemma-language.ts";
export { Profile } from "./profile/profile.schema.ts";
export { findReadings } from "./pronunciation/find-readings.ts";
export { loadReading } from "./pronunciation/load-reading.ts";
export type {
  MatchDeps,
  MatchPrompt,
  MatchRequest,
  SenseToPronounce,
} from "./pronunciation/match-senses.types.ts";
export { PronunciationMatch } from "./pronunciation/pronunciation-match.schema.ts";
export type { FindReadingsDeps, Reading, WordToPronounce } from "./pronunciation/reading.types.ts";
export { TranscriptionStyle } from "./pronunciation/transcription-style.schema.ts";
export type {
  Chosen,
  MissingReason,
  Substitution,
  WordPronunciation,
} from "./pronunciation/word-pronunciation.types.ts";
export { primaryLanguage } from "./shared/primary-language.ts";
export { err, ok, type Result } from "./shared/result.ts";
