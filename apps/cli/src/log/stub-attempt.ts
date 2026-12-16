import type { Attempt } from "./attempt.schema.ts";

/** For tests: a word that was added without any events. */
export function stubAttempt(changes: Partial<Attempt> = {}): Attempt {
  return {
    v: 1,
    at: "2026-12-16T12:00:00.000Z",
    text: "bow",
    settings: {
      nativeLang: "uk",
      learningLang: "en",
      provider: "gemini",
      model: "flash",
      transcription: "simple",
      sources: ["wikimedia"],
    },
    ai: [],
    questions: [],
    lookups: [],
    downloads: [],
    duplicates: [],
    replaced: [],
    result: { status: "added", word: "bow", deck: "English", pronunciation: null },
    ...changes,
  };
}
