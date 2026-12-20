import { expect, it } from "vitest";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { showListProgress } from "./show-list-progress.ts";

it("counts the seconds of a pause down and then shows the words again", async () => {
  const { terminal, shown } = stubTerminal();
  const progress = showListProgress(terminal);
  progress.update({ done: 1, waiting: 0, total: 3 });
  await progress.pause(1200);

  const seconds = shown.flatMap((text) => /in (\d+) s$/u.exec(text)?.[1] ?? []);
  expect([...new Set(seconds)]).toEqual(["2", "1"]);
  expect(shown.at(-1)).toBe("Adding words: 1 of 3");
});
