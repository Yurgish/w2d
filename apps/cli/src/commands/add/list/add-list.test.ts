import { stripVTControlCharacters } from "node:util";
import type { LookupInput } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { expect, it, vi } from "vitest";
import type { LeftWords } from "#adapters/left-words/left-words.types.ts";
import { terminalChoice } from "#adapters/terminal/terminal-choice.ts";
import type { AddWordResult } from "#shared/add-word-result.types.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import { wordKey } from "#shared/word-key.ts";
import { stubAddedWord } from "#testing/stub-added-word.ts";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { addList } from "./add-list.ts";
import type { AddOne } from "./add-list.types.ts";

const SINCE = "2026-12-18T10:00:00.000Z";
const { analysis } = stubAddedWord("word");
const closed: Diagnosis = {
  code: "anki_unavailable",
  url: "http://127.0.0.1:8765",
  isLocal: true,
  detail: "closed",
};

const note = (word: string) => ok(stubAddedWord(word));
const added = (text: string): AddWordResult => ok([note(text)]);
const failed = (error: Diagnosis): AddWordResult => err(error);

function stubLeftWords(...earlier: LookupInput[]) {
  const words = new Map(earlier.map((word) => [wordKey(word), word]));
  const leftWords: LeftWords = {
    list: async () => ok([...words.values()].map((word) => ({ word, since: SINCE }))),
    async save(saved) {
      for (const word of saved) {
        words.set(wordKey(word), word);
      }
      return ok(undefined);
    },
    async finish(word) {
      words.delete(wordKey(word));
      return ok(undefined);
    },
  };
  return { leftWords, saved: () => [...words.values()].map(({ text }) => text) };
}

async function run(
  texts: string[],
  results: Record<string, AddWordResult | AddOne>,
  {
    answers = [] as (string | boolean)[],
    earlier = [] as LookupInput[],
    deck = undefined as Diagnosis | undefined,
  } = {},
) {
  const { leftWords, saved } = stubLeftWords(...earlier);
  const { terminal, notes, lines, shown } = stubTerminal(...answers);
  const add = vi.fn<AddOne>(async (word, user) => {
    const result = results[word.text] ?? added(word.text);
    return typeof result === "function" ? result(word, user) : result;
  });
  const report = await addList(
    texts.map((text) => ({ text })),
    {
      parallel: 1,
      user: terminalChoice(terminal),
      terminal,
      looksUpAudio: false,
      leftWords,
      checkDeck: async () => deck,
      createAdd: () => add,
    },
  );
  const outcomes = Object.fromEntries(
    report.words.map(({ text, outcome }) => [text, outcome.kind]),
  );
  return {
    report,
    outcomes,
    add,
    saved: saved(),
    notes,
    lines: lines.map(stripVTControlCharacters),
    shown,
  };
}

it("sorts the words by what happened to them", async () => {
  const { report, outcomes, lines, saved } = await run(["ordeal", "bank", "blorft", "bow"], {
    bank: ok([err({ analysis, error: { code: "skipped" } })]),
    blorft: failed({ code: "not_found", text: "blorft" }),
    bow: failed({ code: "wrong_answer", detail: "no senses" }),
  });
  expect(outcomes).toEqual({ ordeal: "added", bank: "known", blorft: "rejected", bow: "left" });
  expect(lines).toEqual([
    "done ordeal  переклад",
    "skipped bank  already in the deck",
    "failed blorft  Not found",
    "failed bow  The AI gave a wrong answer, try again: no senses",
  ]);
  expect(report).toMatchObject({ stopped: undefined, earlier: undefined });
  expect(saved).toEqual(["bow"]);
});

it("keeps a word when only a part of its notes was added", async () => {
  const { outcomes, saved } = await run(["bow"], {
    bow: ok([note("bow"), err({ analysis, error: { code: "rejected", detail: "busy" } })]),
  });
  expect(outcomes).toEqual({ bow: "left" });
  expect(saved).toEqual(["bow"]);
});

it("stops when the next words would fail too", async () => {
  const { report, outcomes, add, saved } = await run(["ordeal", "bank", "bow"], {
    bank: failed(closed),
  });
  expect(add).toHaveBeenCalledTimes(2);
  expect(outcomes).toEqual({ ordeal: "added", bank: "left", bow: "left" });
  expect(report.stopped).toEqual(closed);
  expect(saved).toEqual(["bank", "bow"]);
});

it("saves the words but does not use the AI when Anki is closed", async () => {
  const { report, add, saved } = await run(["ordeal"], {}, { deck: closed });
  expect(add).not.toHaveBeenCalled();
  expect(report.stopped).toEqual(closed);
  expect(saved).toEqual(["ordeal"]);
});

it("names the word of a question, and keeps the word without an answer", async () => {
  const askSpelling: AddOne = async ({ text }, user) => {
    const answer = await user.confirmSpelling(`${text}!`);
    return answer.ok
      ? added(text)
      : failed({ code: answer.error.code, detail: answer.error.message });
  };
  const { outcomes, notes, lines, shown } = await run(
    ["recieve", "adress", "ordeal"],
    { recieve: askSpelling, adress: askSpelling },
    { answers: [true, false] },
  );
  expect(notes.slice(1).map((title) => stripVTControlCharacters(title))).toEqual([
    "recieve",
    "adress",
  ]);
  expect(outcomes).toEqual({ recieve: "added", adress: "left", ordeal: "added" });
  expect(lines[0]).toContain("question recieve");
  expect(shown).toContain("0 of 3 · ordeal · 2 with a question");
});

it("goes on after a bug that one word finds", async () => {
  const { report, outcomes } = await run(["bow", "ordeal"], {
    bow: async () => {
      throw new Error("boom");
    },
  });
  expect(outcomes).toEqual({ bow: "left", ordeal: "added" });
  expect(report.stopped).toBeUndefined();
});

it("reminds about the words of earlier lists", async () => {
  const { report } = await run(["ordeal"], {}, { earlier: [{ text: "bow" }, { text: "bank" }] });
  expect(report.earlier).toEqual({ count: 2, since: SINCE });
});
