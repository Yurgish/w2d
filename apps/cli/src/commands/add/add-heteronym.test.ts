import type {
  Analysis,
  Deck,
  DeckError,
  LlmError,
  LlmProvider,
  Pronunciation,
  Result,
  SavedNote,
  WordSource,
} from "@w2d/core";
import { err, ok } from "@w2d/core";
import { analyzePrompt, matchPrompt } from "@w2d/prompts";
import { describe, expect, it, vi } from "vitest";
import { terminalChoice } from "#adapters/terminal/terminal-choice.ts";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { addWord } from "./add-word.ts";

const sense = (translation: string): Analysis["senses"][number] => ({
  partOfSpeech: "noun",
  fixedPreposition: null,
  translations: [translation],
  definition: "",
  definitionL1: null,
  examples: [],
  register: "neutral",
  domain: null,
  synonyms: [],
  antonyms: [],
  matchesContext: false,
});
const bow: Analysis = {
  status: "ok",
  input: "bow",
  detectedLanguage: "en",
  confidence: 1,
  correctedSpelling: null,
  entryType: "word",
  lemma: "bow",
  inputFormNote: null,
  reading: null,
  gender: null,
  article: null,
  forms: [],
  literalTranslation: null,
  senses: [sense("лук"), sense("уклін"), sense("бант")],
  clarification: null,
};
const matches = [1, 2, 1].map((pronunciation, index) => ({
  sense: index + 1,
  rhymesWith: "",
  pronunciation,
}));
const say = (ipa: string, id: string): Pronunciation => ({
  partsOfSpeech: ["noun"],
  transcriptions: [{ ipa, accent: null }],
  recordings: [{ id, accent: null, synthetic: false }],
});
const duplicate = err<DeckError>({ code: "duplicate", message: "duplicate" });
const saved = (id: number) => ok({ id, word: "bow" });

function setup(
  answers: (string | string[])[],
  saves: Result<SavedNote, DeckError>[] = [],
  oldReading = "",
) {
  const replies: unknown[] = [bow, { matches }];
  const llm: LlmProvider = { generateStructured: async () => ok(replies.shift()) };
  const loadRecording = vi.fn<WordSource["loadRecording"]>(async () =>
    err({ code: "unavailable", message: "" }),
  );
  const source: WordSource = {
    name: "stub",
    findWord: async () =>
      ok({ pronunciations: [say("/boʊ/", "1.ogg"), say("/baʊ/", "2.ogg")], isComplete: true }),
    loadRecording,
  };
  const addNote = vi.fn<Deck["add"]>(async () => saves.shift() ?? saved(1));
  const old = {
    id: 7,
    word: "bow",
    transcriptions: oldReading ? [oldReading] : [],
    fields: { Reading: oldReading },
    tags: [],
    senses: [["старе"]],
  };
  const { terminal, questions } = stubTerminal(...answers);
  const add = () =>
    addWord(
      { text: "bow" },
      {
        profile: { nativeLang: "uk", learningLangs: ["en"] },
        diagnose: {
          llmError: async ({ message }: LlmError) => ({
            code: "llm_unavailable" as const,
            provider: "gemini" as const,
            detail: message,
          }),
          deckError: ({ message }: DeckError) => ({
            code: "anki_connect_missing" as const,
            detail: message,
          }),
        },
        prompt: analyzePrompt,
        llm,
        pronunciation: {
          sources: [source],
          style: "simple",
          matcher: { llm, prompt: matchPrompt },
        },
        user: terminalChoice(terminal),
        openDeck: async () =>
          ok({
            name: "English",
            add: addNote,
            replace: async () => saved(7),
            findSame: async () => ok([old]),
          }),
      },
    );
  const written = () =>
    addNote.mock.calls.map(([{ analysis, pronunciation }]) => [
      pronunciation?.transcription.ok ? pronunciation.transcription.value.value : "",
      analysis.senses.map(({ translations }) => translations.join(", ")).join("; "),
    ]);
  return { add, addNote, written, loadRecording, terminal, questions };
}

describe("addWord with a heteronym", () => {
  it("adds a card for each chosen pronunciation", async () => {
    const { add, written, terminal } = setup([["0", "1"]]);
    expect(await add()).toMatchObject({ value: [{ ok: true }, { ok: true }] });
    expect(written()).toEqual([
      ["/boʊ/", expect.stringContaining("бант")],
      ["/baʊ/", expect.stringContaining("уклін")],
    ]);
    expect(written()[0]?.[1]).not.toContain("уклін");
    expect(vi.mocked(terminal.selectMany).mock.calls[0]?.slice(1)).toEqual([
      [
        { value: "0", label: "/boʊ/  noun  лук; бант" },
        { value: "1", label: "/baʊ/  noun  уклін" },
      ],
      ["0"],
    ]);
  });

  it("loads the audio only for the chosen card", async () => {
    const { add, loadRecording } = setup([["1"]]);
    await add();
    expect(loadRecording.mock.calls.map(([{ id }]) => id)).toEqual(["2.ogg"]);
  });

  it("adds nothing when there is nobody to choose", async () => {
    const { add, addNote } = setup([]);
    expect(await add()).toMatchObject({ error: { code: "unanswered" } });
    expect(addNote).not.toHaveBeenCalled();
  });

  it("goes on when one card fails, and says which one", async () => {
    const closed = err<DeckError>({ code: "unavailable", message: "closed" });
    const { add } = setup([["0", "1"]], [closed, saved(2)]);
    const senses = [{ translations: ["лук"] }, { translations: ["бант"] }];
    expect(await add()).toMatchObject({
      value: [{ error: { analysis: { senses }, error: { detail: "closed" } } }, { ok: true }],
    });
  });

  it("does not ask about a note with another pronunciation", async () => {
    const { add, addNote, questions } = setup([["1"]], [duplicate, saved(2)], "/boʊ/");
    expect(await add()).toMatchObject({ value: [{ ok: true }] });
    expect(addNote.mock.calls[1]?.[1]).toEqual({ allowDuplicate: true });
    expect(questions).toHaveLength(1);
  });

  it.each(["/baʊ/", ""])("asks about a note with the pronunciation %j", async (oldReading) => {
    const { add, addNote, questions } = setup([["1"], "skip"], [duplicate], oldReading);
    expect(await add()).toMatchObject({ value: [{ error: { error: { code: "skipped" } } }] });
    expect(addNote).toHaveBeenCalledTimes(1);
    expect(questions).toHaveLength(2);
  });
});
