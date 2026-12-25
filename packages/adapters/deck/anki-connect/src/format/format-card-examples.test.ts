import type { Sense } from "@w2d/core";
import { Analysis } from "@w2d/core";
import { describe, expect, it } from "vitest";
import haeuser from "#note/fixtures/haeuser-inflected.json" with { type: "json" };
import { formatCardExamples } from "./format-card-examples.ts";

const house = Analysis.parse(haeuser).senses[0] as Sense;

function sense(...texts: string[]): Sense {
  const examples = texts.map((text) => ({ text, translation: "", targetParts: [] }));
  return { ...house, examples };
}

/** The sentences in the field, and those of them that the question shows. */
function read(...senses: Sense[]) {
  const html = formatCardExamples(senses);
  const texts = (pattern: RegExp) => [...html.matchAll(pattern)].map(([, text]) => text);
  return {
    all: texts(/<div class="example">(.*?)</gu),
    question: texts(/<div class="question-example"><div class="example">(.*?)</gu),
  };
}

describe("formatCardExamples", () => {
  it("asks with one example of every meaning", () => {
    const { all, question } = read(sense("a1", "a2"), sense("b1"), sense("c1"), sense("d1"));

    expect(question).toEqual(["a1", "b1", "c1", "d1"]);
    expect(all).toEqual(question);
  });

  it("asks with one example of a single meaning and keeps the others", () => {
    expect(read(sense("a1", "a2", "a3"))).toEqual({ all: ["a1", "a2", "a3"], question: ["a1"] });
  });

  it("skips a meaning without examples", () => {
    expect(read(sense(), sense("b1", "b2"))).toEqual({ all: ["b1", "b2"], question: ["b1"] });
  });

  it("returns an empty field without examples", () => {
    expect(formatCardExamples([sense()])).toBe("");
  });
});
