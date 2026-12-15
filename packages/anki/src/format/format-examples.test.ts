import type { Sense } from "@w2d/core";
import { describe, expect, it } from "vitest";
import { formatExamples } from "./format-examples.ts";

function sense(...examples: [text: string, ...targetParts: string[]][]): Sense {
  return {
    partOfSpeech: "verb",
    translations: ["переклад"],
    definition: "Definition",
    definitionL1: null,
    examples: examples.map(([text, ...targetParts]) => ({ text, translation: "", targetParts })),
    register: "neutral",
    domain: null,
    synonyms: [],
    antonyms: [],
    matchesContext: false,
  };
}

/** Examples without the markup around them. */
function texts(...senses: Sense[]): string[] {
  return [...formatExamples(senses).matchAll(/<div class="example">(.*?)<div/gu)].map(
    ([, text]) => text ?? "",
  );
}

describe("formatExamples", () => {
  it("highlights every part of the target", () => {
    expect(texts(sense(["She picked it up.", "picked", "up"]))).toEqual([
      "She <b>picked</b> it <b>up</b>.",
    ]);
  });

  it("keeps an example whose target is not found", () => {
    expect(texts(sense(["She picked it up.", "pick up"]))).toEqual(["She picked it up."]);
  });

  it("escapes the text around and inside the target", () => {
    expect(texts(sense(["R&D < all", "R&D"]))).toEqual(["<b>R&amp;D</b> &lt; all"]);
  });

  it("shows every sense before second examples and stops at three", () => {
    expect(texts(sense(["a1"], ["a2"], ["a3"]), sense(["b1"], ["b2"]))).toEqual(["a1", "b1", "a2"]);
  });

  it("returns an empty field without examples", () => {
    expect(formatExamples([sense()])).toBe("");
  });
});
