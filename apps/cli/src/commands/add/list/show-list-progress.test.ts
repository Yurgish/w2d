import { expect, it } from "vitest";
import { stubAddedWord } from "#testing/stub-added-word.ts";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { showListProgress } from "./show-list-progress.ts";

it("counts the seconds of a pause down and then shows the words again", async () => {
  const { terminal, shown } = stubTerminal();
  const progress = showListProgress(terminal);
  progress.update({ done: 1, active: [{ text: "bow" }], waiting: 0, total: 3 });
  await progress.pause(1200);

  const seconds = shown.flatMap((text) => /in (\d+) s$/u.exec(text)?.[1] ?? []);
  expect([...new Set(seconds)]).toEqual(["2", "1"]);
  expect(shown.at(-1)).toBe("1 of 3 · bow");
});

it("keeps the lines of other words until the question is answered", async () => {
  const { terminal, lines } = stubTerminal();
  const progress = showListProgress(terminal);
  await progress.asking({ text: "recieve" }, async () => {
    progress.finish({ text: "bow" }, { kind: "added", notes: [stubAddedWord("bow")] });
    expect(lines).toEqual([]);
  });
  expect(lines).toHaveLength(1);
});
