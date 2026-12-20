import type {
  Analysis,
  Deck,
  DeckError,
  LlmError,
  LlmProvider,
  LookupInput,
  Result,
  SavedNote,
  WordSource,
} from "@w2d/core";
import { err, ok } from "@w2d/core";
import { analyzePrompt } from "@w2d/prompts";
import { describe, expect, it, vi } from "vitest";
import { terminalChoice } from "#adapters/terminal/terminal-choice.ts";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { addWord } from "./add-word.ts";

const ordeal: Analysis = {
  status: "ok",
  input: "ordeal",
  detectedLanguage: "en",
  confidence: 1,
  correctedSpelling: null,
  entryType: "word",
  lemma: "ordeal",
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
      translations: ["випробування"],
      definition: "A very difficult experience.",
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
const typo: Analysis = {
  ...ordeal,
  status: "needs_clarification",
  correctedSpelling: "ordeal",
  senses: [],
  clarification: { question: "Можливо, ordeal?", options: ["ordeal"] },
};
const sentence: Analysis = {
  ...typo,
  correctedSpelling: null,
  clarification: { question: "Що вивчити?", options: ["turn down", "set off"] },
};
const old = {
  id: 7,
  word: "ordeal",
  transcriptions: [],
  fields: { Word: "ordeal" },
  tags: [],
  senses: [["мука"]],
};
const saved = (id: number) => ok({ id, word: "ordeal" });
const duplicate: DeckError = { code: "duplicate", message: "duplicate" };

function setup(
  analyses: Analysis[],
  answers: (string | boolean | string[])[] = [],
  saves: Result<SavedNote, DeckError>[] = [saved(1)],
) {
  const asked: LookupInput[] = [];
  const generateStructured = vi.fn<LlmProvider["generateStructured"]>(async ({ prompt }) => {
    asked.push(JSON.parse(prompt));
    return ok(analyses.shift());
  });
  const add = vi.fn<Deck["add"]>(async () => saves.shift() ?? saved(1));
  const replace = vi.fn<Deck["replace"]>(async () => saved(7));
  const openDeck = vi.fn<() => Promise<Result<Deck, DeckError>>>(async () =>
    ok({ name: "English", add, replace, findSame: async () => ok([old]) }),
  );
  const findWord = vi.fn<WordSource["findWord"]>(async () => ok(null));
  const source: WordSource = { name: "stub", findWord, loadRecording: vi.fn() };
  const { terminal, warnings } = stubTerminal(...answers);
  const deps = {
    profile: { nativeLang: "uk", learningLangs: ["en-GB"] },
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
    pronunciation: { sources: [source], style: "simple" as const },
    user: terminalChoice(terminal),
    openDeck,
  };
  return { deps, terminal, asked, generateStructured, findWord, add, replace, openDeck, warnings };
}

describe("addWord", () => {
  it("adds a note", async () => {
    const { deps, add } = setup([ordeal]);
    expect(await addWord({ text: "ordeal" }, deps)).toEqual(
      ok([
        ok({
          word: "ordeal",
          analysis: ordeal,
          pronunciation: { transcription: err("not_found"), audio: err("not_found") },
          deck: "English",
          replaced: false,
        }),
      ]),
    );
    expect(add.mock.calls[0]?.[0].analysis).toEqual(ordeal);
  });

  it("looks up the pronunciation in the accent from the profile", async () => {
    const { deps, findWord, add } = setup([ordeal]);
    const accent = { label: "UK", regions: ["GB"] };
    const pronunciation = {
      partsOfSpeech: [],
      transcriptions: [{ ipa: "/ɔːˈdiːl/", accent }],
      recordings: [],
    };
    findWord.mockResolvedValue(ok({ pronunciations: [pronunciation], isComplete: true }));

    await addWord({ text: "ordeal" }, deps);
    expect(findWord).toHaveBeenCalledWith({ lemma: "ordeal", language: "en-GB" });
    expect(add.mock.calls[0]?.[0].pronunciation?.transcription).toMatchObject({
      value: { value: "/ɔːˈdiːl/" },
    });
  });

  it("adds the note when the pronunciation source fails", async () => {
    const { deps, findWord, add } = setup([ordeal]);
    findWord.mockResolvedValue(err({ code: "unavailable", message: "timeout" }));
    expect((await addWord({ text: "ordeal" }, deps)).ok).toBe(true);
    expect(add).toHaveBeenCalledTimes(1);
  });

  it("does not ask the AI when Anki is closed", async () => {
    const { deps, openDeck, generateStructured } = setup([ordeal]);
    openDeck.mockResolvedValue(err({ code: "unavailable", message: "No answer" }));
    expect(await addWord({ text: "ordeal" }, deps)).toEqual(
      err({ code: "anki_connect_missing", detail: "No answer" }),
    );
    expect(generateStructured).not.toHaveBeenCalled();
  });

  it("finds out why Anki does not answer also when it is closed before the note is added", async () => {
    const { deps } = setup([ordeal], [], [err({ code: "unavailable", message: "No answer" })]);
    expect(await addWord({ text: "ordeal" }, deps)).toEqual(
      ok([err({ analysis: ordeal, error: { code: "anki_connect_missing", detail: "No answer" } })]),
    );
  });

  it("finds out why the AI does not answer", async () => {
    const { deps, generateStructured } = setup([]);
    generateStructured.mockResolvedValue(err({ code: "unavailable", message: "timeout" }));
    expect(await addWord({ text: "ordeal" }, deps)).toEqual(
      err({ code: "llm_unavailable", provider: "gemini", detail: "timeout" }),
    );
  });

  it("analyzes the corrected spelling again with the same context", async () => {
    const { deps, asked } = setup([typo, ordeal], [true]);
    const result = await addWord({ text: "ordeel", context: "What an ordeel" }, deps);
    expect(result.ok).toBe(true);
    expect(asked[1]).toMatchObject({ text: "ordeal", context: "What an ordeel" });
  });

  it("adds nothing when the correction is declined", async () => {
    const { deps, add } = setup([typo], [false]);
    expect(await addWord({ text: "ordeel" }, deps)).toMatchObject({ error: { code: "cancelled" } });
    expect(add).not.toHaveBeenCalled();
  });

  it("uses the sentence as the context of the chosen phrase", async () => {
    const { deps, terminal, asked, add } = setup([sentence, ordeal], [["set off"]]);
    await addWord({ text: "She turned it down and set off." }, deps);
    expect(vi.mocked(terminal.selectMany).mock.calls[0]?.[0]).toBe(
      "Which words or phrases to learn?",
    );
    expect(asked[1]).toMatchObject({
      text: "set off",
      context: "She turned it down and set off.",
    });
    expect(add.mock.calls[0]?.[0].input.context).toBe("She turned it down and set off.");
  });

  it("stops when the AI keeps asking", async () => {
    const { deps } = setup([typo, typo, typo], [true, true, true]);
    expect(await addWord({ text: "x" }, deps)).toMatchObject({ error: { code: "unclear" } });
  });

  it("accepts the native language and refuses a third one", async () => {
    const native = setup([{ ...ordeal, detectedLanguage: "uk" }]);
    expect((await addWord({ text: "випробування" }, native.deps)).ok).toBe(true);

    const third = setup([{ ...ordeal, detectedLanguage: "de" }]);
    const result = await addWord({ text: "Häuser" }, third.deps);
    expect(result).toEqual(err({ code: "wrong_language", detected: "de", learning: ["en-GB"] }));
    expect(third.add).not.toHaveBeenCalled();
  });

  it("does not add a word that does not exist", async () => {
    const { deps, add } = setup([{ ...ordeal, status: "not_found", senses: [] }]);
    expect(await addWord({ text: "blorft" }, deps)).toMatchObject({ error: { code: "not_found" } });
    expect(add).not.toHaveBeenCalled();
  });

  it("adds a duplicate only with permission", async () => {
    const allowed = setup([ordeal], ["add"], [err(duplicate), saved(2)]);
    expect(await addWord({ text: "ordeal" }, allowed.deps)).toMatchObject({
      value: [{ ok: true }],
    });
    expect(allowed.warnings[0]).toContain("мука");
    expect(allowed.warnings[0]).toContain("випробування");
    expect(allowed.add.mock.calls[1]?.[1]).toEqual({ allowDuplicate: true });

    for (const [answers, code] of [
      [["skip"], "skipped"],
      [[], "unanswered"],
    ] as const) {
      const refused = setup([ordeal], [...answers], [err(duplicate)]);
      expect(await addWord({ text: "ordeal" }, refused.deps)).toMatchObject({
        value: [{ error: { error: { code } } }],
      });
      expect(refused.add).toHaveBeenCalledTimes(1);
      expect(refused.replace).not.toHaveBeenCalled();
    }
  });

  it("replaces the chosen note instead of adding one", async () => {
    const { deps, add, replace } = setup([ordeal], ["7"], [err(duplicate)]);
    expect(await addWord({ text: "ordeal" }, deps)).toMatchObject({
      value: [{ value: { replaced: true } }],
    });
    expect(replace.mock.calls[0]?.[0]).toEqual(old);
    expect(replace.mock.calls[0]?.[1].analysis.senses[0]?.translations).toEqual(["випробування"]);
    expect(add).toHaveBeenCalledTimes(1);
  });

  it("suggests a separate note only for a new meaning", async () => {
    for (const [translation, suggested] of [
      ["випробування", "add"],
      ["мука", "skip"],
    ] as const) {
      const senses = ordeal.senses.map((sense) => ({ ...sense, translations: [translation] }));
      const { deps, terminal } = setup([{ ...ordeal, senses }], ["skip"], [err(duplicate)]);
      await addWord({ text: "ordeal" }, deps);
      expect(vi.mocked(terminal.select).mock.calls[0]?.[2]).toBe(suggested);
    }
  });
});
