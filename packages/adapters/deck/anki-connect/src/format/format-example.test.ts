import { describe, expect, it } from "vitest";
import { formatExample, formatQuestionExample } from "./format-example.ts";

const example = { text: "Das Haus ist alt.", translation: "Дім < старий.", targetParts: ["Haus"] };

describe("formatExample", () => {
  it("folds the translation under the sentence", () => {
    expect(formatExample(example)).toBe(
      '<details class="example"><summary>Das <b>Haus</b> ist alt.</summary>' +
        '<div class="part-exampleTranslation">Дім &lt; старий.</div></details>',
    );
  });

  it.each(["", " "])("has nothing to open when the translation is %j", (translation) => {
    expect(formatExample({ ...example, translation })).toBe(
      '<div class="example">Das <b>Haus</b> ist alt.</div>',
    );
  });
});

describe("formatQuestionExample", () => {
  it("does not have the translation at all", () => {
    expect(formatQuestionExample(example)).toBe(
      '<div class="example">Das <b>Haus</b> ist alt.</div>',
    );
  });
});
