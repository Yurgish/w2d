import type {
  Analysis,
  Deck,
  DeckError,
  LlmError,
  LlmProvider,
  Pronunciation,
  Result,
  WordSource,
} from "@w2d/core";
import { err, ok } from "@w2d/core";
import { analyzePrompt, matchPrompt } from "@w2d/prompts";
import { describe, expect, it, vi } from "vitest";
import { Attempt } from "#adapters/attempt-log/attempt.schema.ts";
import { terminalChoice } from "#adapters/terminal/terminal-choice.ts";
import { stubAttempt } from "#testing/stub-attempt.ts";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { recordAttempt } from "./record-attempt.ts";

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
  senses: [
    {
      partOfSpeech: "noun",
      fixedPreposition: null,
      translations: ["лук"],
      definition: "A weapon.",
      definitionL1: null,
      examples: [],
      register: "neutral",
      domain: null,
      synonyms: [],
      antonyms: [],
      matchesContext: false,
    },
  ],
  clarification: null,
};
const accent = { label: "US", regions: ["US"] };
const weapon: Pronunciation = {
  partsOfSpeech: ["noun"],
  transcriptions: [{ ipa: "/boʊ/", accent }],
  recordings: [{ id: "bow.ogg", accent, synthetic: false }],
};
const old = {
  id: 7,
  word: "bow",
  transcriptions: [],
  fields: { Word: "bow" },
  tags: ["exam"],
  senses: [["уклін"]],
};
const duplicate: DeckError = { code: "duplicate", message: "duplicate" };

function setup(answers: (string | boolean | string[])[] = []) {
  const generateStructured = vi.fn<LlmProvider["generateStructured"]>(async () => ok(bow));
  const findWord = vi.fn<WordSource["findWord"]>(async () =>
    ok({ pronunciations: [weapon], isComplete: true }),
  );
  const loadRecording = vi.fn<WordSource["loadRecording"]>(async () =>
    ok({
      data: new Uint8Array([201, 202, 203]),
      extension: "mp3",
      author: "Ann",
      license: "CC0",
      pageUrl: null,
      synthetic: false,
    }),
  );
  const add = vi.fn<Deck["add"]>(async () => ok({ id: 1, word: "bow" }));
  const openDeck = vi.fn<() => Promise<Result<Deck, DeckError>>>(async () =>
    ok({
      name: "English",
      add,
      replace: async () => ok({ id: 7, word: "bow" }),
      findSame: async () => ok([old]),
    }),
  );
  const lines: string[] = [];
  const record = () =>
    recordAttempt(
      { text: "bow", context: "a bow and arrow" },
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
        llm: { generateStructured },
        pronunciation: {
          sources: [{ name: "wikimedia", findWord, loadRecording }],
          style: "simple",
          matcher: { llm: { generateStructured }, prompt: matchPrompt },
        },
        user: terminalChoice(stubTerminal(...answers).terminal),
        openDeck,
      },
      stubAttempt().settings,
      { add: async (attempt) => void lines.push(JSON.stringify(attempt)) },
    );
  const logged = () => {
    expect(lines).toHaveLength(1);
    return Attempt.parse(JSON.parse(lines[0] ?? ""));
  };
  return { record, logged, lines, generateStructured, findWord, loadRecording, add, openDeck };
}

describe("recordAttempt", () => {
  it("writes what was found and what was chosen, without the audio itself", async () => {
    const { record, logged, lines } = setup();
    expect((await record()).ok).toBe(true);
    expect(logged()).toMatchObject({
      text: "bow",
      context: "a bow and arrow",
      ai: [{ purpose: "analysis", answer: bow }],
      lookups: [{ source: "wikimedia", lemma: "bow", entry: { pronunciations: [weapon] } }],
      downloads: [{ id: "bow.ogg", author: "Ann", license: "CC0" }],
      result: {
        status: "finished",
        notes: [
          {
            status: "added",
            word: "bow",
            translations: [["лук"]],
            pronunciation: {
              transcription: { ipa: "/boʊ/", source: "wikimedia", accent: "US", substitutions: [] },
              audio: { source: "wikimedia", accent: "US" },
            },
          },
        ],
      },
    });
    expect(lines[0]).not.toContain("201");
  });

  it("writes how the AI and the user chose between pronunciations", async () => {
    const { record, logged, generateStructured, findWord } = setup([["1"]]);
    const [sense] = bow.senses;
    const senses = [sense, { ...sense, translations: ["уклін"] }];
    const matches = [
      { sense: 1, rhymesWith: "go", pronunciation: 1 },
      { sense: 2, rhymesWith: "cow", pronunciation: 2 },
    ];
    generateStructured.mockResolvedValueOnce(ok({ ...bow, senses }));
    generateStructured.mockResolvedValueOnce(ok({ matches }));
    const bend = { ...weapon, transcriptions: [{ ipa: "/baʊ/", accent }], recordings: [] };
    findWord.mockResolvedValue(ok({ pronunciations: [weapon, bend], isComplete: true }));
    await record();
    expect(logged()).toMatchObject({
      ai: [{ purpose: "analysis" }, { purpose: "pronunciation", answer: { matches } }],
      questions: [
        {
          kind: "readings",
          lemma: "bow",
          offered: [{ ipa: "/boʊ/" }, { ipa: "/baʊ/" }],
          answer: [{ ipa: "/baʊ/", translations: [["уклін"]] }],
        },
      ],
      result: { notes: [{ translations: [["уклін"]] }] },
    });
  });

  it("writes why an answer of the AI was rejected", async () => {
    const { record, logged, generateStructured } = setup();
    generateStructured.mockResolvedValueOnce(ok({ ...bow, senses: [] }));
    await record();
    const { ai } = logged();
    expect(ai).toHaveLength(2);
    expect(ai[0]?.problem).toContain("At least one sense");
    expect(ai[1]?.problem).toBeUndefined();
  });

  it("writes the errors of the AI and of the sources", async () => {
    const limited = setup();
    const error = { code: "rate_limited" as const, message: "Too many requests" };
    limited.generateStructured.mockResolvedValue(err(error));
    await limited.record();
    expect(limited.logged()).toMatchObject({
      ai: [{ error }],
      result: {
        status: "failed",
        error: { code: "llm_unavailable", provider: "gemini", detail: "Too many requests" },
      },
    });

    const offline = setup();
    offline.findWord.mockResolvedValue(err({ code: "unavailable", message: "timeout" }));
    await offline.record();
    expect(offline.logged()).toMatchObject({
      lookups: [{ error: { message: "timeout" } }],
      result: { notes: [{ pronunciation: { audio: { missing: "source_failed" } } }] },
    });

    const silent = setup();
    silent.loadRecording.mockResolvedValue(err({ code: "unavailable", message: "HTTP 500" }));
    await silent.record();
    expect(silent.logged().downloads).toMatchObject([
      { id: "bow.ogg", error: { message: "HTTP 500" } },
    ]);
  });

  it("writes the duplicate and the answer of the user", async () => {
    for (const [answers, answer, status] of [
      [["add"], "add", "added"],
      [["7"], "replace", "replaced"],
      [["skip"], "skip", "failed"],
      [[], { refused: "unanswered" }, "failed"],
    ] as const) {
      const { record, logged, add } = setup([...answers]);
      add.mockResolvedValueOnce(err(duplicate));
      await record();
      expect(logged()).toMatchObject({
        duplicates: [[["уклін"]]],
        questions: [{ kind: "duplicate", word: "bow", answer }],
        result: { notes: [{ status }] },
      });
    }
  });

  it("writes which note was not added and why", async () => {
    const { record, logged, add } = setup();
    add.mockResolvedValue(err({ code: "unavailable", message: "closed" }));
    await record();
    expect(logged().result).toEqual({
      status: "finished",
      notes: [
        {
          status: "failed",
          translations: [["лук"]],
          error: { code: "anki_connect_missing", detail: "closed" },
        },
      ],
    });
  });

  it("keeps the old content of a replaced note", async () => {
    const { record, logged, add } = setup(["7"]);
    add.mockResolvedValueOnce(err(duplicate));
    await record();
    expect(logged()).toMatchObject({
      replaced: [{ id: 7, fields: { Word: "bow" }, tags: ["exam"] }],
      result: { notes: [{ status: "replaced" }] },
    });
  });

  it("writes the answers to the questions of the AI", async () => {
    const { record, logged, generateStructured } = setup([["bow"], true]);
    const unclear = { ...bow, status: "needs_clarification" as const, senses: [] };
    const clarification = { options: ["bow", "arrow"] };
    generateStructured.mockResolvedValueOnce(ok({ ...unclear, clarification }));
    generateStructured.mockResolvedValueOnce(
      ok({ ...unclear, clarification, correctedSpelling: "bow" }),
    );
    await record();
    expect(logged().questions).toEqual([
      { kind: "option", ...clarification, answer: ["bow"] },
      { kind: "spelling", corrected: "bow", answer: "accepted" },
    ]);
  });

  it("reads the only answer of version 0.1", () => {
    const question = { kind: "option", options: ["bow"], answer: "bow" };
    const old = { ...question, question: "Що вивчити?" };
    expect(Attempt.parse({ ...stubAttempt(), questions: [old] }).questions).toEqual([
      { ...question, answer: ["bow"] },
    ]);
  });

  it("writes an unexpected error and passes it on", async () => {
    const { record, logged, openDeck } = setup();
    openDeck.mockRejectedValue(new Error("boom"));
    await expect(record()).rejects.toThrow("boom");
    expect(logged().result).toEqual({
      status: "failed",
      error: { code: "unexpected", detail: "boom" },
    });
  });
});
