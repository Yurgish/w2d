export { Analysis, EntryType } from "#domain/analysis/analysis.schema.ts";
export { PartOfSpeech, Register, Sense } from "#domain/analysis/sense.schema.ts";
export { splitByTarget } from "#domain/analysis/split-by-target.ts";
export type { TextSegment } from "#domain/analysis/split-by-target.types.ts";
export type { DeckEntry, ExistingNote, SavedNote } from "#domain/deck/deck-entry.types.ts";
export { hasOtherPronunciation } from "#domain/deck/has-other-pronunciation.ts";
export { isNewMeaning } from "#domain/deck/is-new-meaning.ts";
export { splitTranslations } from "#domain/deck/split-translations.ts";
export type { ImageFile } from "#domain/image/image-file.types.ts";
export { cleanSpaces } from "#domain/input/clean-text.ts";
export { LookupInput } from "#domain/input/lookup-input.schema.ts";
export { normalizeInput } from "#domain/input/normalize-input.ts";
export type { InputError } from "#domain/input/normalize-input.types.ts";
export { splitIntoSentences } from "#domain/input/split-into-sentences.ts";
export { lemmaLanguage } from "#domain/profile/lemma-language.ts";
export { Profile } from "#domain/profile/profile.schema.ts";
export type { Reading, SenseToPronounce } from "#domain/pronunciation/reading.types.ts";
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
export type { AudioEncoder, AudioEncoderError } from "#ports/audio-encoder.port.ts";
export type { AddNoteOptions, Deck, DeckError } from "#ports/deck.port.ts";
export type { ImageReader, ImageReaderError } from "#ports/image-reader.port.ts";
export type { LlmError, LlmProvider, StructuredRequest } from "#ports/llm-provider.port.ts";
export type {
  AnalyzePrompt,
  AnalyzeRequest,
  FormatPrompt,
  FormatRequest,
  MatchPrompt,
  MatchRequest,
  Prompt,
} from "#ports/prompts.port.ts";
export type { SecretError, SecretStore } from "#ports/secret-store.port.ts";
export type { DuplicateDecision, Refusal, UserChoice } from "#ports/user-choice.port.ts";
export type { WordQuery, WordSource, WordSourceError } from "#ports/word-source.port.ts";
export { addWord } from "#use-cases/add-word/add-word.ts";
export type {
  AddedNote,
  AddedWord,
  AddWordDeps,
  AddWordError,
  FailedNote,
  NoteError,
  Step,
} from "#use-cases/add-word/add-word.types.ts";
export { addWords } from "#use-cases/add-words/add-words.ts";
export type { AddWordsDeps, ListProgress } from "#use-cases/add-words/add-words.types.ts";
export { analyzeInput } from "#use-cases/analyze-input/analyze-input.ts";
export type {
  AnalyzeDeps,
  AnalyzedInput,
  AnalyzeError,
} from "#use-cases/analyze-input/analyze-input.types.ts";
export { findReadings } from "#use-cases/find-readings/find-readings.ts";
export type {
  FindReadingsDeps,
  WordToPronounce,
} from "#use-cases/find-readings/find-readings.types.ts";
export { loadReading } from "#use-cases/find-readings/load-reading.ts";
export type { MatchDeps } from "#use-cases/find-readings/match-senses.types.ts";
export { PronunciationMatch } from "#use-cases/find-readings/pronunciation-match.schema.ts";
export { FormatAnswer } from "#use-cases/format-list/format-answer.schema.ts";
export { formatList } from "#use-cases/format-list/format-list.ts";
export type {
  FormatDeps,
  FormatError,
  FormattedList,
} from "#use-cases/format-list/format-list.types.ts";
export { paceLlm } from "#use-cases/pace-llm/pace-llm.ts";
export type { LlmPace, PaceDeps } from "#use-cases/pace-llm/pace-llm.types.ts";
