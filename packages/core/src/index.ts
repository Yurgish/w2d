export { Analysis, EntryType } from "#domain/analysis/analysis.schema.ts";
export { PartOfSpeech, Register, Sense } from "#domain/analysis/sense.schema.ts";
export { splitByTarget } from "#domain/analysis/split-by-target.ts";
export type { TextSegment } from "#domain/analysis/split-by-target.types.ts";
export type { DeckEntry, ExistingNote, SavedNote } from "#domain/deck/deck-entry.types.ts";
export { hasOtherPronunciation } from "#domain/deck/has-other-pronunciation.ts";
export { isNewMeaning } from "#domain/deck/is-new-meaning.ts";
export { splitTranslations } from "#domain/deck/split-translations.ts";
export { LookupInput } from "#domain/input/lookup-input.schema.ts";
export { normalizeInput } from "#domain/input/normalize-input.ts";
export type { InputError } from "#domain/input/normalize-input.types.ts";
export { lemmaLanguage } from "#domain/profile/lemma-language.ts";
export { Profile } from "#domain/profile/profile.schema.ts";
export { TranscriptionStyle } from "#domain/pronunciation/transcription-style.schema.ts";
export type {
  Accent,
  AudioFile,
  Pronunciation,
  Recording,
  Transcription,
  WordEntry,
} from "#domain/pronunciation/word-entry.types.ts";
export type {
  Chosen,
  MissingReason,
  Substitution,
  WordPronunciation,
} from "#domain/pronunciation/word-pronunciation.types.ts";
export { primaryLanguage } from "#domain/shared/primary-language.ts";
export { err, ok, type Result } from "#domain/shared/result.ts";
export type { AddNoteOptions, Deck, DeckError } from "#ports/deck.port.ts";
export type { LlmError, LlmProvider, StructuredRequest } from "#ports/llm-provider.port.ts";
export type {
  AnalyzePrompt,
  AnalyzeRequest,
  MatchPrompt,
  MatchRequest,
  Prompt,
} from "#ports/prompts.port.ts";
export type { WordQuery, WordSource, WordSourceError } from "#ports/word-source.port.ts";
export { analyzeInput } from "#use-cases/analyze-input/analyze-input.ts";
export type {
  AnalyzeDeps,
  AnalyzedInput,
  AnalyzeError,
} from "#use-cases/analyze-input/analyze-input.types.ts";
export { findReadings } from "#use-cases/find-readings/find-readings.ts";
export { loadReading } from "#use-cases/find-readings/load-reading.ts";
export type {
  MatchDeps,
  SenseToPronounce,
} from "#use-cases/find-readings/match-senses.types.ts";
export { PronunciationMatch } from "#use-cases/find-readings/pronunciation-match.schema.ts";
export type {
  FindReadingsDeps,
  Reading,
  WordToPronounce,
} from "#use-cases/find-readings/reading.types.ts";
