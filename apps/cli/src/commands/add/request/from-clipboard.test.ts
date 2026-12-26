import { err, ok } from "@w2d/core";
import { expect, it, vi } from "vitest";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { contextFromClipboard, requestFromClipboard } from "./from-clipboard.ts";

it.each([
  ["trial\nset off\nordeal", "list"],
  ["trial | The trial was very long indeed.\nordeal", "list"],
  ["She set off\nat dawn.", "text"],
  ["The committee had not yet decided\nwhat to do about it", "text"],
])("suggests what %j is", async (copied, suggested) => {
  const { terminal } = stubTerminal("text");
  expect(await requestFromClipboard(copied, terminal)).toEqual(
    ok({ kind: "word", input: { text: copied } }),
  );
  expect(vi.mocked(terminal.select).mock.calls[0]?.[2]).toBe(suggested);
});

it("does not guess about several lines when nobody can answer", async () => {
  expect(await requestFromClipboard("trial\nordeal", stubTerminal().terminal)).toMatchObject({
    error: { code: "no_terminal" },
  });
});

it("asks when the word is not in the copied text", async () => {
  const agreed = stubTerminal(true);
  const input = { text: "go", context: "She went home." };
  expect(await contextFromClipboard("go", input.context, agreed.terminal)).toEqual(
    ok({ kind: "word", input }),
  );
  expect(agreed.warnings).toEqual([expect.stringContaining('"go" is not in this text')]);

  const refused = stubTerminal(false);
  expect(await contextFromClipboard("go", input.context, refused.terminal)).toEqual(
    err({ code: "cancelled" }),
  );
});

it("finds a phrase that is cut into lines", async () => {
  const { terminal, questions } = stubTerminal();
  await contextFromClipboard("set off", "They set\r\noff at dawn.", terminal);
  expect(questions).toEqual([]);
});
