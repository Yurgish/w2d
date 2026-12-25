import { describe, expect, it } from "vitest";
import { CardSettings } from "#card-layout/card-settings.schema.ts";
import { PRESETS } from "#card-layout/presets.ts";
import { resolveLayout } from "#card-layout/resolve-layout.ts";
import { createCardCss } from "./create-card-css.ts";

function css(senses: string[]): string {
  return createCardCss(resolveLayout(CardSettings.parse({ senses }), "de"));
}

/** The declarations of the rule with exactly this selector. */
function rule(styles: string, selector: string): string {
  const start = styles.indexOf(`\n${selector} {`);
  return start === -1 ? "" : styles.slice(start, styles.indexOf("}", start));
}

describe("createCardCss", () => {
  it("hides every part of a meaning except the chosen ones", () => {
    const styles = css(["translation", "synonyms"]);

    expect(rule(styles, ".sense-body > *")).toContain("display: none");
    expect(rule(styles, ".sense-body .part-synonyms")).toContain("display: block");
    expect(rule(styles, ".sense-body .part-definition")).toBe("");
  });

  it("orders the parts as in the settings", () => {
    const styles = css(["definition", "translation"]);

    expect(rule(styles, ".sense-body .part-definition")).toContain("order: 1");
    expect(rule(styles, ".sense-body .sense-head")).toContain("order: 2");
  });

  it("shows the part of speech only where the meanings differ in it", () => {
    const styles = css(["translation"]);

    expect(rule(styles, ".senses:not(.mixed-pos) .part-partOfSpeech")).toContain("display: none");
  });

  it("shows the preposition only with several meanings: a single one has it in the word", () => {
    const styles = css(["translation"]);

    expect(rule(styles, ".sense:only-child .part-preposition")).toContain("display: none");
  });

  it("puts the number beside the meaning, and only when there are several", () => {
    const styles = css(["translation"]);

    expect(rule(styles, ".sense")).toContain("display: flex");
    expect(rule(styles, ".sense-body")).toContain("flex-direction: column");
    expect(rule(styles, ".sense::before")).toContain("counter(sense)");
    expect(rule(styles, ".sense:only-child::before")).toContain("display: none");
  });

  it("shows the usual definition where the native one is missing", () => {
    const fallback = ".no-native .part-definition";

    const native = css(["translation", "examples", "definitionNative"]);
    expect(rule(native, fallback)).toContain("display: block");
    expect(rule(native, fallback)).toContain("order: 3");
    // With both parts the usual definition is there anyway, once.
    expect(rule(css(["translation", "definition", "definitionNative"]), fallback)).toBe("");
    expect(rule(css(["translation"]), fallback)).toBe("");
  });

  it("does not repeat the example of the question when the meanings have examples", () => {
    const repeated = ".answer .block-example";

    expect(rule(css(["translation", "examples"]), repeated)).toContain("display: none");
    expect(rule(css(["translation"]), repeated)).toBe("");
  });

  it("does not repeat the translation of a single meaning on the reversed card", () => {
    const repeated = ".answer.reverse .sense:only-child .sense-head";

    expect(rule(css(["translation"]), repeated)).toContain("display: none");
  });

  it("hides the translation of a single meaning on any card that shows it on the question", () => {
    const { intermediate } = PRESETS;
    const repeated = ".answer.forward .sense:only-child .sense-head";
    const asked = { ...intermediate.forward, front: ["word", "translation"] } as const;

    expect(rule(createCardCss({ ...intermediate, forward: asked }), repeated)).toContain(
      "display: none",
    );
    expect(rule(createCardCss(intermediate), repeated)).toBe("");
  });

  it("never shows a translation of an example on the question", () => {
    const styles = css(["translation", "examples", "exampleTranslation"]);

    expect(rule(styles, ".part-exampleTranslation")).toContain("display: none");
    expect(rule(styles, ".sense-body .part-exampleTranslation")).toContain("display: block");
  });

  it("shows an arrow at an example only when its translation can be opened", () => {
    const arrow = ".sense-body summary::after";

    expect(rule(css(["translation", "examples", "exampleTranslation"]), arrow)).toContain("▾");
    expect(rule(css(["translation", "examples"]), arrow)).toBe("");
  });

  it("hides a folded part until a tap, and has the button only then", () => {
    const hidden = ".answer.forward .unfold:not([open]) ~ .senses .part-definitionNative";
    const button = ".answer.forward .unfold";

    const { intermediate, beginner } = PRESETS;
    expect(rule(createCardCss(intermediate), hidden)).toContain("display: none");
    expect(rule(createCardCss(intermediate), button)).toContain("display: block");
    expect(rule(createCardCss(beginner), hidden)).toBe("");
    expect(rule(createCardCss(beginner), button)).toBe("");
    expect(rule(createCardCss(beginner), ".unfold")).toContain("display: none");
  });

  it("does not fold what the meanings do not show", () => {
    const senses = ["translation", "definition"] as const;

    expect(
      rule(createCardCss({ ...PRESETS.intermediate, senses }), ".answer.forward .unfold"),
    ).toBe("");
  });

  it("does not fold the translation where it is the question", () => {
    const styles = createCardCss(PRESETS.advanced);

    expect(rule(styles, ".answer.forward .unfold")).toContain("display: block");
    expect(rule(styles, ".answer.reverse .unfold")).toBe("");
  });

  it.each(Object.entries(PRESETS))("leaves the colours of %s to Anki", (_, layout) => {
    expect(createCardCss(layout)).not.toMatch(/color|background|opacity|nightMode/iu);
  });
});
