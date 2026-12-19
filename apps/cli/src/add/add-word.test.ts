import type { AnkiDeck, AnkiError } from "@w2d/anki";
import type { Analysis, LlmError, LlmProvider, LookupInput, Result, WordSource } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { describe, expect, it, vi } from "vitest";
import { stubTerminal } from "../terminal/stub-terminal.ts";
import { addWord } from "./add-word.ts";
import type { AddWordDeps } from "./add-word.types.ts";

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
const old = { id: 7, fields: { Word: "ordeal" }, tags: [], senses: [["мука"]] };
const duplicate: AnkiError = { code: "duplicate", message: "duplicate" };

function setup(
  analyses: Analysis[],
  answers: (string | boolean | string[])[] = [],
  saves: Result<number, AnkiError>[] = [ok(1)],
) {
  const asked: LookupInput[] = [];
  const generateStructured = vi.fn<LlmProvider["generateStructured"]>(async ({ prompt }) => {
    asked.push(JSON.parse(prompt));
    return ok(analyses.shift());
  });
  const addNote = vi.fn<AnkiDeck["addNote"]>(async () => saves.shift() ?? ok(1));
  const replaceNote = vi.fn<AnkiDeck["replaceNote"]>(async () => ok(null));
  const openDeck = vi.fn<AddWordDeps["openDeck"]>(async () =>
    ok({ name: "English", addNote, replaceNote, findSameWord: async () => ok([old]) }),
  );
  const findWord = vi.fn<WordSource["findWord"]>(async () => ok(null));
  const source: WordSource = { name: "stub", findWord, loadRecording: vi.fn() };
  const { terminal, warnings } = stubTerminal(...answers);
  const deps = {
    profile: { nativeLang: "uk", learningLangs: ["en-GB"] },
    noteOptions: {},
    explainLlmError: async ({ message }: LlmError) => message,
    llm: { generateStructured },
    pronunciation: { sources: [source], style: "simple" as const },
    terminal,
    openDeck,
  };
  return { deps, asked, generateStructured, findWord, addNote, replaceNote, openDeck, warnings };
}

describe("addWord", () => {
  it("adds a note", async () => {
    const { deps, addNote } = setup([ordeal]);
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
    expect(addNote.mock.calls[0]?.[0].fields.Word).toBe("ordeal");
  });

  it("looks up the pronunciation in the accent from the profile", async () => {
    const { deps, findWord, addNote } = setup([ordeal]);
    const accent = { label: "UK", regions: ["GB"] };
    const pronunciation = {
      partsOfSpeech: [],
      transcriptions: [{ ipa: "/ɔːˈdiːl/", accent }],
      recordings: [],
    };
    findWord.mockResolvedValue(ok({ pronunciations: [pronunciation], isComplete: true }));

    await addWord({ text: "ordeal" }, deps);
    expect(findWord).toHaveBeenCalledWith({ lemma: "ordeal", language: "en-GB" });
    expect(addNote.mock.calls[0]?.[0].fields.Reading).toBe("/ɔːˈdiːl/");
  });

  it("adds the note when the pronunciation source fails", async () => {
    const { deps, findWord, addNote } = setup([ordeal]);
    findWord.mockResolvedValue(err({ code: "unavailable", message: "timeout" }));
    expect((await addWord({ text: "ordeal" }, deps)).ok).toBe(true);
    expect(addNote).toHaveBeenCalledTimes(1);
  });

  it("does not ask the AI when Anki is closed", async () => {
    const { deps, openDeck, generateStructured } = setup([ordeal]);
    openDeck.mockResolvedValue(err({ code: "anki", message: "No answer" }));
    expect(await addWord({ text: "ordeal" }, deps)).toMatchObject({ error: { code: "anki" } });
    expect(generateStructured).not.toHaveBeenCalled();
  });

  it("analyzes the corrected spelling again with the same context", async () => {
    const { deps, asked } = setup([typo, ordeal], [true]);
    const result = await addWord({ text: "ordeel", context: "What an ordeel" }, deps);
    expect(result.ok).toBe(true);
    expect(asked[1]).toMatchObject({ text: "ordeal", context: "What an ordeel" });
  });

  it("adds nothing when the correction is declined", async () => {
    const { deps, addNote } = setup([typo], [false]);
    expect(await addWord({ text: "ordeel" }, deps)).toMatchObject({ error: { code: "cancelled" } });
    expect(addNote).not.toHaveBeenCalled();
  });

  it("uses the sentence as the context of the chosen phrase", async () => {
    const { deps, asked, addNote } = setup([sentence, ordeal], ["set off"]);
    await addWord({ text: "She turned it down and set off." }, deps);
    expect(asked[1]).toMatchObject({
      text: "set off",
      context: "She turned it down and set off.",
    });
    expect(addNote.mock.calls[0]?.[0].fields.Context).toBe("She turned it down and set off.");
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
    expect(result).toMatchObject({ error: { code: "wrong_language" } });
    expect(third.addNote).not.toHaveBeenCalled();
  });

  it("does not add a word that does not exist", async () => {
    const { deps, addNote } = setup([{ ...ordeal, status: "not_found", senses: [] }]);
    expect(await addWord({ text: "blorft" }, deps)).toMatchObject({ error: { code: "not_found" } });
    expect(addNote).not.toHaveBeenCalled();
  });

  it("adds a duplicate only with permission", async () => {
    const allowed = setup([ordeal], ["add"], [err(duplicate), ok(2)]);
    expect(await addWord({ text: "ordeal" }, allowed.deps)).toMatchObject({
      value: [{ ok: true }],
    });
    expect(allowed.warnings[0]).toContain("мука");
    expect(allowed.warnings[0]).toContain("випробування");
    expect(allowed.addNote.mock.calls[1]?.[1]).toEqual({ allowDuplicate: true });

    for (const [answers, code] of [
      [["skip"], "cancelled"],
      [[], "no_terminal"],
    ] as const) {
      const refused = setup([ordeal], [...answers], [err(duplicate)]);
      expect(await addWord({ text: "ordeal" }, refused.deps)).toMatchObject({
        value: [{ error: { code } }],
      });
      expect(refused.addNote).toHaveBeenCalledTimes(1);
      expect(refused.replaceNote).not.toHaveBeenCalled();
    }
  });

  it("replaces the chosen note instead of adding one", async () => {
    const { deps, addNote, replaceNote } = setup([ordeal], ["7"], [err(duplicate)]);
    expect(await addWord({ text: "ordeal" }, deps)).toMatchObject({
      value: [{ value: { replaced: true } }],
    });
    expect(replaceNote.mock.calls[0]?.[0]).toEqual(old);
    expect(replaceNote.mock.calls[0]?.[1].fields.Translation).toBe("випробування");
    expect(addNote).toHaveBeenCalledTimes(1);
  });

  it("suggests a separate note only for a new meaning", async () => {
    for (const [translation, suggested] of [
      ["випробування", "add"],
      ["мука", "skip"],
    ] as const) {
      const senses = ordeal.senses.map((sense) => ({ ...sense, translations: [translation] }));
      const { deps } = setup([{ ...ordeal, senses }], ["skip"], [err(duplicate)]);
      await addWord({ text: "ordeal" }, deps);
      expect(vi.mocked(deps.terminal.select).mock.calls[0]?.[2]).toBe(suggested);
    }
  });
});
