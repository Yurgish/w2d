import { describe, expect, it } from "vitest";
import { CARD_BLOCKS } from "#card-blocks/card-blocks.ts";
import { blockList } from "./block-list.schema.ts";
import { forward } from "./kinds/forward.ts";
import { reverse } from "./kinds/reverse.ts";

const LISTS = {
  "forward.front": blockList(forward, "front"),
  "forward.back": blockList(forward, "back"),
  "reverse.front": blockList(reverse, "front"),
  "reverse.back": blockList(reverse, "back"),
};
type Side = keyof typeof LISTS;
const SIDES = ["forward.front", "forward.back", "reverse.front", "reverse.back"] as const;

/** One letter for each side, in the order of SIDES: Required, Optional, Forbidden, reDundant. */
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
const REQUIRED: Record<Side, string> = {
  "forward.front": "word",
  "forward.back": "senses",
  "reverse.front": "translation",
  "reverse.back": "word senses",
};

function problems(side: Side, ids: string[]): string[] {
  const parsed = LISTS[side].safeParse(ids);
  return parsed.success ? [] : parsed.error.issues.map(({ message }) => message);
}

describe("blockList", () => {
  it("has exactly the blocks of the table", () => {
    expect(CARD_BLOCKS.map(({ id }) => id)).toEqual(Object.keys(RULES));
  });

  it.each(Object.entries(RULES))("allows %s only where it belongs", (id, rules) => {
    for (const [index, side] of SIDES.entries()) {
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
});
