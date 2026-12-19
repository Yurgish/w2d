import type { Analysis, MissingReason, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { expect, it } from "vitest";
import { formatAddResult } from "./format-add-result.ts";

const missing: Result<never, MissingReason> = err("not_found");

function added(lemma: string, isMissing = false) {
  const analysis = { entryType: "word", lemma, senses: [] } as unknown as Analysis;
  const pronunciation = isMissing ? { transcription: missing, audio: missing } : undefined;
  return ok({ word: lemma, analysis, pronunciation, deck: "English", replaced: false });
}
const weapon = { senses: [{ translations: ["лук"] }] } as unknown as Analysis;
const failed = err({ analysis: weapon, error: { code: "rejected" as const, detail: "closed" } });

it("shows every note, also after a failed one", () => {
  const output = formatAddResult(ok([added("bow"), failed, added("bow")]), true);
  expect(output.messages.map(({ kind }) => kind)).toEqual(["success", "error", "success"]);
  expect(output.messages[0]?.text).toContain("Added to English");
  expect(output.messages[1]?.text).toBe("лук: closed");
  expect(output.failed).toBe(true);
});

it("does not name the only note that failed", () => {
  expect(formatAddResult(ok([failed]), true)).toEqual({
    messages: [{ kind: "error", text: "closed" }],
    failed: true,
  });
});

it("tells about `w2d why` only when it can explain a problem", () => {
  const format = (lemma: string, isMissing: boolean, isLogged: boolean) =>
    formatAddResult(ok([added(lemma, isMissing)]), isLogged).messages[0]?.text;
  expect(format("give up", true, true)).toContain("Details: w2d why give up");
  expect(format("don't", true, true)).toContain(`Details: w2d why "don't"`);
  expect(format("bow", true, false)).not.toContain("Details");
  expect(format("bow", false, true)).not.toContain("Details");
});
