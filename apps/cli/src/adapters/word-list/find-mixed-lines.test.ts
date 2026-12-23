import { describe, expect, it } from "vitest";
import { findMixedLines } from "./find-mixed-lines.ts";

describe("findMixedLines", () => {
  it.each([
    "apple, pear, plum",
    "1. apple",
    "2) pear",
    "- apple",
    "• apple",
    "apple\tяблуко",
    "apple; pear",
    "12345",
    "---",
    "const x = 5;",
    "<b>apple</b>",
    "https://example.com",
    "belong envelope Ruth to rue knowledge slur swear macabre desire preciding replica gestalt",
  ])("finds %j", (line) => {
    expect(findMixedLines(`ordeal\n${line}`)).toEqual([2]);
  });

  it.each([
    "easy come, easy go",
    "She opened the door, looked around, and smiled at all of us",
    "bank | We sat, talked, and laughed on the river bank",
    "give up",
    "half-hearted",
    "look forward to",
    "їжак | Їжак спить.",
    "go | She went home.",
    "I went to the shop with my friend",
    "you can't have your cake and eat it",
    "When we finally got to the station the last train to the city had already left.",
    "apple pear plum",
    "",
  ])("passes %j", (line) => {
    expect(findMixedLines(line)).toEqual([]);
  });
});
