import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { HeteronymSet } from "../heteronyms/heteronym-set.schema.ts";
import { PronunciationSet } from "../pronunciation/pronunciation-set.schema.ts";
import { EvalSet } from "./eval-set.schema.ts";
import { loadEvalSet } from "./load-eval-set.ts";

const folder = fileURLToPath(new URL("../../cases/", import.meta.url));

function jsonFiles(path: string): string[] {
  return readdirSync(path)
    .filter((name) => name.endsWith(".json"))
    .map((name) => path + name);
}

describe("loadEvalSet", () => {
  it.each(jsonFiles(folder))("reads %s", async (path) => {
    expect((await loadEvalSet(path, EvalSet)).cases.length).toBeGreaterThan(0);
  });

  it.each(jsonFiles(`${folder}heteronyms/`))("reads %s", async (path) => {
    expect((await loadEvalSet(path, HeteronymSet)).cases.length).toBeGreaterThan(0);
  });

  it.each(jsonFiles(`${folder}pronunciation/`))("reads %s", async (path) => {
    expect((await loadEvalSet(path, PronunciationSet)).cases.length).toBeGreaterThan(0);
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
