import { err, ok } from "@w2d/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AddedWord, AddInput } from "../add/add-word.types.ts";
import type { History } from "../history/history.types.ts";
import { stubTerminal } from "../terminal/stub-terminal.ts";
import { runSession } from "./run-session.ts";

let lines: string[];
let history: History;
beforeEach(() => {
  lines = [];
  history = { entries: () => [...lines], add: async (line) => void lines.push(line) };
});

const added = ok([ok({ word: "ordeal" } as AddedWord)]);
const failed = err({ code: "not_found" as const, message: "Not found" });

describe("runSession", () => {
  it("goes on after a failed word and ends on an empty line", async () => {
    const { terminal } = stubTerminal("blorft", "ordeal", " ");
    const add = vi.fn<AddInput>(async ({ text }) => (text === "blorft" ? failed : added));
    const onResult = vi.fn();

    expect(await runSession(terminal, history, add, onResult)).toEqual(ok(undefined));
    expect(add.mock.calls.map(([input]) => input.text)).toEqual(["blorft", "ordeal"]);
    expect(onResult.mock.calls).toEqual([[failed], [added]]);
  });

  it("remembers each line as typed, before the word is added", async () => {
    const { terminal } = stubTerminal("blorft", "bank | river bank", "");
    const add = vi.fn<AddInput>(async () => {
      expect(lines).toHaveLength(add.mock.calls.length);
      return failed;
    });

    await runSession(terminal, history, add, vi.fn());
    expect(lines).toEqual(["blorft", "bank | river bank"]);
    expect(vi.mocked(terminal.askWithHistory).mock.calls.map(([, shown]) => shown)).toEqual([
      [],
      ["blorft"],
      ["blorft", "bank | river bank"],
    ]);
  });

  it("ends without an error on Ctrl+C", async () => {
    const { terminal } = stubTerminal();
    vi.mocked(terminal.askWithHistory).mockResolvedValue(err({ code: "cancelled", message: "" }));
    expect((await runSession(terminal, history, vi.fn(), vi.fn())).ok).toBe(true);
  });

  it("fails without a terminal", async () => {
    const { terminal } = stubTerminal();
    expect(await runSession(terminal, history, vi.fn(), vi.fn())).toMatchObject({
      error: { code: "no_terminal" },
    });
  });
});
