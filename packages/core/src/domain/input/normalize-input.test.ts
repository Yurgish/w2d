import { describe, expect, it } from "vitest";
import { normalizeInput } from "./normalize-input.ts";

function normalizedText(text: string): string | undefined {
  const result = normalizeInput({ text });
  return result.ok ? result.value.text : undefined;
}

describe("normalizeInput", () => {
  it.each([
    ["  Häuser \n", "Häuser"],
    ["give \t  up", "give up"],
    ["«Häuser»,", "Häuser"],
    ["„Apfel“", "Apfel"],
    ["(“word”).", "word"],
    ["¿Qué?", "Qué"],
    ["wait…", "wait"],
  ])("cleans %j to %j", (raw, expected) => {
    expect(normalizedText(raw)).toBe(expected);
  });

  it.each(["March", "march", "C++", "C#", ".NET", "-chen", "'tis", "м'яч", "run (out)"])(
    "keeps %j unchanged",
    (text) => {
      expect(normalizedText(text)).toBe(text);
    },
  );

  it("turns a letter with a separate accent into one character (NFC)", () => {
    expect(normalizedText("a\u0308")).toBe("\u00e4");
  });

  it.each(["", "   ", "«»", "?!"])("rejects %j as empty", (text) => {
    expect(normalizeInput({ text })).toEqual({ ok: false, error: { code: "empty_input" } });
  });

  it("keeps punctuation in context and cleans highlight", () => {
    const result = normalizeInput({
      text: "bank",
      context: " «We sat  on the river bank.» ",
      highlight: " bank.",
      sourceLang: "en",
      targetLang: "uk",
    });

    expect(result).toEqual({
      ok: true,
      value: {
        text: "bank",
        context: "«We sat on the river bank.»",
        highlight: "bank",
        sourceLang: "en",
        targetLang: "uk",
      },
    });
  });

  it("drops context and highlight that are blank", () => {
    const result = normalizeInput({ text: "bank", context: "  ", highlight: "" });

    expect(result).toStrictEqual({ ok: true, value: { text: "bank" } });
  });
});
