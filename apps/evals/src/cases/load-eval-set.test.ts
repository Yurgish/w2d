import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { EvalSet } from "./eval-set.schema.ts";
import { loadEvalSet } from "./load-eval-set.ts";

const folder = fileURLToPath(new URL("../../cases/", import.meta.url));

describe("loadEvalSet", () => {
  it.each(readdirSync(folder))("reads %s", async (file) => {
    const set = await loadEvalSet(folder + file);

    expect(set.cases.length).toBeGreaterThan(0);
  });
});

describe("EvalSet", () => {
  const set = {
    profile: { nativeLang: "uk", learningLangs: ["en"] },
    cases: [{ input: { text: "bank" }, expect: { status: "ok", lemma: "bank" } }],
  };

  it("needs only a profile and cases", () => {
    expect(EvalSet.safeParse(set).success).toBe(true);
  });

  it("rejects a typo in a field name", () => {
    const cases = [{ input: { text: "bank" }, expect: { status: "ok", lema: "bank" } }];

    expect(EvalSet.safeParse({ ...set, cases }).error?.issues[0]?.message).toContain("lema");
  });
});
