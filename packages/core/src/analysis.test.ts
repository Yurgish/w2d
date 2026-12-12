import { describe, expect, it } from "vitest";
import { z } from "zod";
import { Analysis } from "./analysis.ts";
import bank from "./testing/fixtures/bank-context.json" with { type: "json" };
import blorft from "./testing/fixtures/blorft-not-found.json" with { type: "json" };
import breakTheIce from "./testing/fixtures/break-the-ice-idiom.json" with { type: "json" };
import haeuser from "./testing/fixtures/haeuser-inflected.json" with { type: "json" };
import recieve from "./testing/fixtures/recieve-typo.json" with { type: "json" };

function issuePaths(value: unknown): string[] {
  const result = Analysis.safeParse(value);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join("."));
}

/** Every object schema nested anywhere in a JSON Schema. */
function objectSchemas(node: unknown): Record<string, unknown>[] {
  if (typeof node !== "object" || node === null) return [];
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

  it('requires a clarification when status is "needs_clarification"', () => {
    expect(issuePaths({ ...recieve, clarification: null })).toEqual(["clarification"]);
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
