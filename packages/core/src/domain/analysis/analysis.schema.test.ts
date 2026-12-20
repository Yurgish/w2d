import { describe, expect, it } from "vitest";
import { z } from "zod";
import bank from "#domain/analysis/fixtures/bank-context.json" with { type: "json" };
import blorft from "#domain/analysis/fixtures/blorft-not-found.json" with { type: "json" };
import breakTheIce from "#domain/analysis/fixtures/break-the-ice-idiom.json" with { type: "json" };
import haeuser from "#domain/analysis/fixtures/haeuser-inflected.json" with { type: "json" };
import recieve from "#domain/analysis/fixtures/recieve-typo.json" with { type: "json" };
import { Analysis } from "./analysis.schema.ts";

function issuePaths(value: unknown): string[] {
  const result = Analysis.safeParse(value);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join("."));
}

function objectSchemas(node: unknown): Record<string, unknown>[] {
  if (typeof node !== "object" || node === null) {
    return [];
  }
  const nested = Object.values(node).flatMap(objectSchemas);
  return "type" in node && node.type === "object" ? [{ ...node }, ...nested] : nested;
}

describe("Analysis", () => {
  it.each([
    ["word with context", bank],
    ["inflected form", haeuser],
    ["typo", recieve],
    ["unknown word", blorft],
    ["idiom", breakTheIce],
  ])("accepts a valid answer: %s", (_name, fixture) => {
    expect(Analysis.parse(fixture)).toEqual(fixture);
  });

  it('requires a sense when status is "ok"', () => {
    expect(issuePaths({ ...bank, senses: [] })).toEqual(["senses"]);
  });

  it('requires a correction or options when status is "needs_clarification"', () => {
    expect(issuePaths({ ...recieve, correctedSpelling: null })).toEqual(["clarification"]);
  });

  it("rejects an answer with a missing field", () => {
    const { lemma: _lemma, ...withoutLemma } = bank;
    expect(issuePaths(withoutLemma)).toEqual(["lemma"]);
  });

  it("converts to JSON Schema that strict structured outputs accept", () => {
    const objects = objectSchemas(z.toJSONSchema(Analysis));

    // Analysis, form, sense, example, clarification
    expect(objects).toHaveLength(5);
    for (const schema of objects) {
      expect(schema.additionalProperties).toBe(false);
      expect(schema.required).toEqual(Object.keys(schema.properties as object));
    }
  });
});
