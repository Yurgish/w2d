import type { Attempt } from "#adapters/attempt-log/attempt.schema.ts";

type Note = Extract<Attempt["result"], { status: "finished" }>["notes"][number];
type SavedNote = Exclude<Note, { status: "failed" }>;

export function stubNote(changes: Partial<SavedNote> = {}): SavedNote {
  return {
    status: "added",
    word: "bow",
    translations: [["лук"]],
    deck: "English",
    pronunciation: null,
    ...changes,
  };
}

/** For tests: a word that was added without any events. */
export function stubAttempt(changes: Partial<Attempt> = {}): Attempt {
  return {
    v: 3,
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
    result: { status: "finished", notes: [stubNote()] },
    ...changes,
  };
}
