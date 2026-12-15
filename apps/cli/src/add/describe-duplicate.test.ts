import type { Analysis } from "@w2d/core";
import { expect, it } from "vitest";
import { describeDuplicate } from "./describe-duplicate.ts";

const run = {
  senses: [
    {
      translations: ["працювати", "функціонувати"],
      examples: [{ text: "The engine runs smoothly now." }],
    },
  ],
} as unknown as Analysis;

it("shows every note with the word and the new meaning", () => {
  const existing = [{ senses: [["бігати", "бігти"]] }, { senses: [["керувати"], ["очолювати"]] }];
  expect(describeDuplicate("to run", run, existing).split("\n")).toEqual([
    '"to run" is already in the deck',
    "In the deck:  бігати, бігти",
    "In the deck:  керувати; очолювати",
    "New:          працювати, функціонувати",
    "              The engine runs smoothly now.",
  ]);
});
