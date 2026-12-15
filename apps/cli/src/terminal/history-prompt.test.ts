import { PassThrough } from "node:stream";
import { describe, expect, it } from "vitest";
import { HistoryPrompt } from "./history-prompt.ts";

const UP = "\u001B[A";
const DOWN = "\u001B[B";
const LEFT = "\u001B[D";
const CTRL_C = "\u0003";

async function answer(history: readonly string[], ...keys: string[]) {
  const input = new PassThrough();
  const output = new PassThrough().resume();
  const result = new HistoryPrompt({ message: "Word", history, input, output }).prompt();
  for (const key of [...keys, "\r"]) {
    input.write(key);
  }
  return result;
}

describe("HistoryPrompt", () => {
  const history = ["ordeal", "bank | river bank"];

  it.each([
    ["the last line", [UP], "bank | river bank"],
    ["an older line", [UP, UP], "ordeal"],
    ["the oldest line when there is nothing above", [UP, UP, UP], "ordeal"],
    ["a newer line", [UP, UP, DOWN], "bank | river bank"],
    ["the unfinished text", ["gi", UP, UP, DOWN, DOWN, "ve"], "give"],
    ["the typed text when there is nothing below", ["give", DOWN], "give"],
    ["an edited old line", [UP, UP, "s"], "ordeals"],
    ["a whole line with the cursor in the middle", ["give", LEFT, LEFT, UP, LEFT, UP], "ordeal"],
  ])("gives %s", async (_name, keys, expected) => {
    expect(await answer(history, ...keys)).toBe(expected);
  });

  it("works without history", async () => {
    expect(await answer([], UP, DOWN)).toBe("");
  });

  it("is cancelled by Ctrl+C", async () => {
    expect(typeof (await answer(history, UP, CTRL_C))).toBe("symbol");
  });
});
