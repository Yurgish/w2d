import { describe, expect, it } from "vitest";
import { splitByTarget } from "./split-by-target.ts";

/** Shows target pieces in brackets: "She [picked] it [up]". */
function mark(text: string, parts: string[]): string | undefined {
  return splitByTarget(text, parts)
    ?.map((segment) => (segment.isTarget ? `[${segment.text}]` : segment.text))
    .join("");
}

describe("splitByTarget", () => {
  it.each([
    ["We sat on the river bank.", ["bank"], "We sat on the river [bank]."],
    ["She picked it up.", ["picked", "up"], "She [picked] it [up]."],
    ["Went home", ["Went"], "[Went] home"],
    ["bank", ["bank"], "[bank]"],
  ])("finds the target in %j", (text, parts, expected) => {
    expect(mark(text, parts)).toBe(expected);
  });

  it("prefers a whole word to a part of another word", () => {
    expect(mark("Put the cup up.", ["up"])).toBe("Put the cup [up].");
    expect(mark("Зійди на під'їзд і їзди", ["їзди"])).toBe("Зійди на під'їзд і [їзди]");
  });

  it("finds a target in a text without spaces", () => {
    expect(mark("私は本を読む", ["読む"])).toBe("私は本を[読む]");
  });

  it.each([
    ["wrong order", ["up", "picked"]],
    ["a part that is not there", ["pick up"]],
    ["one word needed twice", ["picked", "picked"]],
    ["an empty part", [""]],
    ["no parts", []],
  ])("returns null for %s", (_name, parts) => {
    expect(splitByTarget("She picked it up.", parts)).toBeNull();
  });
});
