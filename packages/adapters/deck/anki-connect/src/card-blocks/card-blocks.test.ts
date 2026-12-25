import { describe, expect, it } from "vitest";
import { CARD_FIELDS } from "#note/note-fields.ts";
import { CARD_BLOCKS } from "./card-blocks.ts";

describe("card blocks", () => {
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
