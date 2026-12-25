import { expect, it } from "vitest";
import { CARD_BLOCKS } from "#card-blocks/card-blocks.ts";
import type { CardKind } from "./card-kind.types.ts";
import { ruleFor } from "./rule-for.ts";

/** Asks for the word by its sound, though the sound gives the word away. */
const listening: CardKind = {
  id: "listening",
  templateName: "Listening",
  asks: "word",
  front: ["audio"],
  back: ["word", "senses"],
};

it("fits a new kind of card without changes in the blocks", () => {
  const front = Object.fromEntries(
    CARD_BLOCKS.map((block) => [block.id, ruleFor(block, listening, "front")]),
  );

  expect(front).toMatchObject({
    audio: "required",
    word: "forbidden",
    reading: "forbidden",
    translation: "optional",
    image: "optional",
  });
});
