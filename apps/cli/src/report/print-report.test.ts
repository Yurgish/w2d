import { log } from "@clack/prompts";
import type { Analysis, MissingReason, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { expect, it, vi } from "vitest";
import { printResult } from "./print-report.ts";

vi.mock("@clack/prompts", () => ({ log: { success: vi.fn(), error: vi.fn() } }));

const missing: Result<never, MissingReason> = err("not_found");

function print(lemma: string, isMissing: boolean, logged: boolean): string {
  const analysis = { entryType: "word", lemma, senses: [] } as unknown as Analysis;
  const pronunciation = isMissing ? { transcription: missing, audio: missing } : undefined;
  printResult(
    ok([ok({ word: lemma, analysis, pronunciation, deck: "English", replaced: false })]),
    logged,
  );
  return vi.mocked(log.success).mock.lastCall?.[0] ?? "";
}

it("prints every note, also after a failed one", () => {
  const analysis = { entryType: "word", lemma: "bow", senses: [] } as unknown as Analysis;
  const weapon = { senses: [{ translations: ["лук"] }] } as unknown as Analysis;
  const failed = err({ analysis: weapon, error: { code: "rejected" as const, detail: "closed" } });
  const note = {
    word: "bow",
    analysis,
    pronunciation: undefined,
    deck: "English",
    replaced: false,
  };
  vi.mocked(log.success).mockClear();
  printResult(ok([ok(note), failed, ok(note)]), true);
  expect(log.success).toHaveBeenCalledTimes(2);
  expect(log.error).toHaveBeenLastCalledWith("лук: closed", expect.anything());

  printResult(ok([failed]), true);
  expect(log.error).toHaveBeenLastCalledWith("closed", expect.anything());
});

it("tells about `w2d why` only when it can explain a problem", () => {
  expect(print("give up", true, true)).toContain("Details: w2d why give up");
  expect(print("don't", true, true)).toContain(`Details: w2d why "don't"`);
  expect(print("bow", true, false)).not.toContain("Details");
  expect(print("bow", false, true)).not.toContain("Details");
});
