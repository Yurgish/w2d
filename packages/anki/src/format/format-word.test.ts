import type { PartOfSpeech } from "@w2d/core";
import { Analysis } from "@w2d/core";
import { describe, expect, it } from "vitest";
import ordealJson from "../note/fixtures/ordeal.json" with { type: "json" };
import { formatWord } from "./format-word.ts";

const ordeal = Analysis.parse(ordealJson);

function word(changes: Partial<Analysis>, partsOfSpeech: PartOfSpeech[] = ["noun"]): Analysis {
  const senses = partsOfSpeech.flatMap((partOfSpeech) =>
    ordeal.senses.map((sense) => ({ ...sense, partOfSpeech })),
  );
  return { ...ordeal, ...changes, senses };
}

describe("formatWord", () => {
  it.each([
    ["das", "Haus", "das Haus"],
    ["l'", "eau", "l'eau"],
    ["l’", "eau", "l’eau"],
  ])("joins the article %j", (article, lemma, expected) => {
    expect(formatWord(word({ article, lemma }), "fr")).toBe(expected);
  });

  it('adds "to" to an English verb', () => {
    expect(formatWord(word({ lemma: "revere" }, ["verb", "verb"]), "en")).toBe("to revere");
    expect(
      formatWord(word({ lemma: "give up", entryType: "phrasal_verb" }, ["phrase"]), "en"),
    ).toBe("to give up");
  });

  it.each([
    ["a word that is also a noun", word({ lemma: "worship" }, ["noun", "verb"]), "en", "worship"],
    ["a modal verb", word({ lemma: "must" }, ["verb"]), "en", "must"],
    ["another language", word({ lemma: "gehen" }, ["verb"]), "de", "gehen"],
    ['a lemma that already has "to"', word({ lemma: "to go" }, ["verb"]), "en", "to go"],
  ])('does not add "to" to %s', (_name, analysis, language, expected) => {
    expect(formatWord(analysis, language)).toBe(expected);
  });

  it.each([
    ["set", "noun", "of", "set of"],
    ["depend", "verb", "on", "to depend on"],
    ["set of", "noun", "of", "set of"],
  ] as const)("adds the fixed preposition to %j", (lemma, partOfSpeech, preposition, expected) => {
    const { senses, ...rest } = word({ lemma }, [partOfSpeech]);
    const withPreposition = senses.map((sense) => ({ ...sense, fixedPreposition: preposition }));
    expect(formatWord({ ...rest, senses: withPreposition }, "en")).toBe(expected);
    expect(formatWord({ ...rest, lemma: "x", senses: [...withPreposition, ...senses] }, "de")).toBe(
      "x",
    );
  });
});
