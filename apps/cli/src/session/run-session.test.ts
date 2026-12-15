import { err, ok } from "@w2d/core";
import { describe, expect, it, vi } from "vitest";
import type { AddedWord, AddInput } from "../add/add-word.types.ts";
import { stubTerminal } from "../terminal/stub-terminal.ts";
import { runSession } from "./run-session.ts";

const added = ok({ word: "ordeal" } as AddedWord);
const failed = err({ code: "not_found" as const, message: "Not found" });

describe("runSession", () => {
  it("goes on after a failed word and ends on an empty line", async () => {
    const { terminal } = stubTerminal("blorft", "ordeal", " ");
    const add = vi.fn<AddInput>(async ({ text }) => (text === "blorft" ? failed : added));
    const onResult = vi.fn();

    expect(await runSession(terminal, add, onResult)).toEqual(ok(undefined));
    expect(add.mock.calls.map(([input]) => input.text)).toEqual(["blorft", "ordeal"]);
    expect(onResult.mock.calls).toEqual([[failed], [added]]);
  });

  it("ends without an error on Ctrl+C", async () => {
    const { terminal } = stubTerminal();
    vi.mocked(terminal.ask).mockResolvedValue(err({ code: "cancelled", message: "" }));
    expect((await runSession(terminal, vi.fn(), vi.fn())).ok).toBe(true);
  });

  it("fails without a terminal", async () => {
    const { terminal } = stubTerminal();
    expect(await runSession(terminal, vi.fn(), vi.fn())).toMatchObject({
      error: { code: "no_terminal" },
    });
  });
});
