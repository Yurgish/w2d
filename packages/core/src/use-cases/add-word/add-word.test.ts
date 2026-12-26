import { describe, expect, it } from "vitest";
import type { Analysis } from "#domain/analysis/analysis.schema.ts";
import blorft from "#domain/analysis/fixtures/blorft-not-found.json" with { type: "json" };
import ordeal from "#domain/analysis/fixtures/ordeal.json" with { type: "json" };
import recieve from "#domain/analysis/fixtures/recieve-typo.json" with { type: "json" };
import type { DeckEntry, ExistingNote } from "#domain/deck/deck-entry.types.ts";
import type { Profile } from "#domain/profile/profile.schema.ts";
import type { Result } from "#domain/shared/result.ts";
import { err, ok } from "#domain/shared/result.ts";
import type { Deck, DeckError } from "#ports/deck.port.ts";
import type { LlmProvider } from "#ports/llm-provider.port.ts";
import type { DuplicateDecision, Refusal, UserChoice } from "#ports/user-choice.port.ts";
import { addWord } from "./add-word.ts";
import type { AddWordDeps } from "./add-word.types.ts";

const analysis = ordeal as Analysis;
const profile: Profile = { nativeLang: "uk", learningLangs: ["en"] };
const old: ExistingNote = {
  id: 7,
  word: "ordeal",
  senses: [analysis.senses[0]?.translations ?? []],
  transcriptions: [],
  tags: [],
  fields: {},
};
const cancelled: Refusal = { code: "cancelled", message: "Cancelled" };

interface Setup {
  readonly answers?: readonly unknown[];
  readonly deck?: Result<Deck, DeckError>;
  readonly user?: Partial<UserChoice>;
}

function setup({ answers = [ordeal], deck, user = {} }: Setup = {}) {
  const queue = [...answers];
  const added: DeckEntry[] = [];
  const llm: LlmProvider = {
    async generateStructured() {
      const answer = queue.shift();
      if (answer === undefined) {
        throw new Error("Unexpected extra call to the AI");
      }
      return ok(answer);
    },
  };
  const fakeDeck: Deck = {
    name: "English",
    async add(entry, options) {
      if (!options?.allowDuplicate && added.length === 0 && duplicates.length > 0) {
        return err({ code: "duplicate", message: "Already there" });
      }
      added.push(entry);
      return ok({ id: 1, word: entry.analysis.lemma });
    },
    async findSame() {
      return ok(duplicates);
    },
    async replace(existing) {
      return ok({ id: existing.id, word: existing.word });
    },
  };
  const duplicates: ExistingNote[] = [];
  const deps: AddWordDeps = {
    profile,
    llm,
    prompt: { build: () => ({ system: "system", prompt: "prompt" }) },
    pronunciation: { sources: [], style: "simple" },
    openDeck: async () => deck ?? ok(fakeDeck),
    user: {
      confirmSpelling: async () => ok(undefined),
      choosePhrases: async (phrases) => ok(phrases),
      chooseReadings: async (_, readings) => ok(readings),
      decideDuplicate: async () => ok({ kind: "skip" }),
      ...user,
    },
  };
  return { deps, added, duplicates, unanswered: () => queue.length };
}

describe("addWord", () => {
  it("adds one note without a sound when there are no sources", async () => {
    const { deps, added } = setup();

    const result = await addWord({ text: "ordeal" }, deps);

    expect(result).toMatchObject({
      ok: true,
      value: [{ ok: true, value: { word: "ordeal", deck: "English", replaced: false } }],
    });
    expect(added).toEqual([{ analysis, input: { text: "ordeal" }, pronunciation: undefined }]);
  });

  it("puts the same picture on every note", async () => {
    const image = { data: new Uint8Array([1]), extension: "png" };
    const sentence = {
      ...recieve,
      correctedSpelling: null,
      clarification: { options: ["turn down", "set off"] },
    };
    const { deps, added } = setup({ answers: [sentence, ordeal, ordeal] });

    await addWord({ text: "She turned it down and set off" }, { ...deps, image });

    expect(added.map((entry) => entry.image)).toEqual([image, image]);
  });

  it("does not ask the AI when the deck cannot be opened", async () => {
    const error: DeckError = { code: "unavailable", message: "Anki is closed" };
    const { deps, unanswered } = setup({ deck: err(error) });

    expect(await addWord({ text: "ordeal" }, deps)).toEqual(err({ code: "deck", cause: error }));
    expect(unanswered()).toBe(1);
  });

  it("analyzes the corrected spelling once the user agrees", async () => {
    const { deps, added } = setup({ answers: [recieve, ordeal] });

    await addWord({ text: "recieve" }, deps);

    expect(added[0]?.input).toEqual({ text: "receive" });
  });

  it("stops when the user rejects the spelling", async () => {
    const { deps } = setup({
      answers: [recieve],
      user: { confirmSpelling: async () => err(cancelled) },
    });

    expect(await addWord({ text: "recieve" }, deps)).toEqual(err(cancelled));
  });

  describe("when a sentence has several phrases", () => {
    const sentence = {
      ...recieve,
      correctedSpelling: null,
      clarification: { options: ["turn down", "set off", "at dawn"] },
    };
    const text = "She turned down the offer and set off at dawn";
    const choosing = {
      choosePhrases: async (phrases: readonly string[]) => ok(phrases.slice(0, 2)),
    };

    it("adds a note for each chosen one, with the sentence as its context", async () => {
      const phrase = (lemma: string) => ({ ...ordeal, lemma });
      const { deps, added } = setup({
        answers: [sentence, phrase("turn down"), phrase("set off")],
        user: choosing,
      });

      expect(await addWord({ text }, deps)).toMatchObject({
        ok: true,
        value: [{ value: { word: "turn down" } }, { value: { word: "set off" } }],
      });
      expect(added.map(({ input }) => input)).toEqual([
        { text: "turn down", context: text },
        { text: "set off", context: text },
      ]);
    });

    it("adds nothing when one of them fails, so another try does not repeat the others", async () => {
      const { deps, added } = setup({ answers: [sentence, ordeal, blorft], user: choosing });

      expect(await addWord({ text }, deps)).toEqual(err({ code: "not_found", text: "set off" }));
      expect(added).toEqual([]);
    });
  });

  it("fails without a note when the word does not exist", async () => {
    const { deps, added } = setup({ answers: [blorft] });

    expect(await addWord({ text: "blorft" }, deps)).toEqual(
      err({ code: "not_found", text: "blorft" }),
    );
    expect(added).toEqual([]);
  });

  it("rejects a language that the user does not learn", async () => {
    const { deps } = setup({ answers: [{ ...ordeal, detectedLanguage: "fr" }] });

    expect(await addWord({ text: "ordeal" }, deps)).toEqual(
      err({ code: "wrong_language", detected: "fr" }),
    );
  });

  describe("when the deck has the word", () => {
    async function decide(decision: DuplicateDecision) {
      const asked: string[] = [];
      const { deps, added, duplicates } = setup({
        user: {
          async decideDuplicate(_, __, suggested) {
            asked.push(suggested);
            return ok(decision);
          },
        },
      });
      duplicates.push(old);
      const result = await addWord({ text: "ordeal" }, deps);
      return { result, added, asked };
    }

    it("skips the note when the user says so", async () => {
      const { result, added, asked } = await decide({ kind: "skip" });

      expect(result).toEqual(ok([err({ analysis, error: { code: "skipped" } })]));
      expect(added).toEqual([]);
      expect(asked).toEqual(["skip"]);
    });

    it("replaces the old note to keep its history", async () => {
      const { result } = await decide({ kind: "replace", note: old });

      expect(result).toMatchObject({ value: [{ value: { word: "ordeal", replaced: true } }] });
    });

    it("adds a separate note", async () => {
      const { result, added } = await decide({ kind: "add" });

      expect(result).toMatchObject({ value: [{ value: { replaced: false } }] });
      expect(added).toHaveLength(1);
    });
  });
});
