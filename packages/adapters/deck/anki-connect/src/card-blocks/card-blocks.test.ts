import { describe, expect, it } from "vitest";
import { blockList } from "#card-kinds/block-list.schema.ts";
import type { CardKindId } from "#card-kinds/card-kinds.ts";
import { CARD_KINDS } from "#card-kinds/card-kinds.ts";
import { CARD_FIELDS } from "#note/note-fields.ts";
import { CARD_BLOCKS } from "./card-blocks.ts";

type CardSide = `${CardKindId}.${"front" | "back"}`;

const SIDES = CARD_KINDS.flatMap((card) => [
  { name: `${card.id}.front`, list: blockList(card, "front") } as const,
  { name: `${card.id}.back`, list: blockList(card, "back") } as const,
]);

/** One letter for each side, in the order of the cards: Required, Optional, Forbidden, reDundant. */
const RULES = {
  word: "RDFR",
  partOfSpeech: "OOOO",
  reading: "OOFO",
  audio: "OOFO",
  example: "ODFD",
  translation: "FDRD",
  senses: "FRFR",
  forms: "OOFO",
  context: "OOFO",
  notes: "FOFO",
  image: "OOOO",
};
const REQUIRED: Record<CardSide, string> = {
  "forward.front": "word",
  "forward.back": "senses",
  "reverse.front": "translation",
  "reverse.back": "word senses",
};

function problems(side: CardSide, ids: string[]): string[] {
  const parsed = SIDES.find(({ name }) => name === side)?.list.safeParse(ids);
  return parsed?.success !== false ? [] : parsed.error.issues.map(({ message }) => message);
}

describe("card blocks", () => {
  it("has exactly the blocks of the table", () => {
    expect(CARD_BLOCKS.map(({ id }) => id)).toEqual(Object.keys(RULES));
  });

  it.each(Object.entries(RULES))("allows %s only where it belongs", (id, rules) => {
    for (const [index, { name: side }] of SIDES.entries()) {
      const others = REQUIRED[side].split(" ").filter((other) => other !== id);
      const allowed = "RO".includes(rules[index] ?? "");

      expect(problems(side, [...others, id]).length === 0, side).toBe(allowed);
      expect(problems(side, others).length > 0, side).toBe(rules[index] === "R");
    }
  });

  it("names the side and the block in every problem", () => {
    expect(problems("reverse.front", ["translation", "word"])).toEqual([
      'reverse.front: "word" would give the answer away',
    ]);
    expect(problems("forward.back", ["senses", "word"])).toEqual([
      'forward.back: "word" is already on the card',
    ]);
    expect(problems("reverse.back", ["word"])).toEqual(['reverse.back: "senses" is required']);
    expect(problems("forward.front", ["word", "audio", "audio"])).toEqual([
      'forward.front: "audio" is listed twice',
    ]);
  });

  it("rejects a block that does not exist", () => {
    expect(problems("forward.front", ["word", "colour"])).toHaveLength(1);
  });

  it("shows only fields of the note, and never the service ones", () => {
    const shown = CARD_BLOCKS.flatMap(({ content }) =>
      [...content.matchAll(/\{\{[#/^]?(\w+)\}\}/gu)].map(([, field]) => field),
    );

    expect(CARD_FIELDS).toEqual(expect.arrayContaining(shown));
    expect(shown).not.toContain("SenseData");
    expect(shown).not.toContain("W2dMeta");
  });

  it("credits the author wherever the audio is", () => {
    const audio = CARD_BLOCKS.find(({ id }) => id === "audio");

    expect(audio?.content).toContain("{{AudioSource}}");
  });
});
