import { describe, expect, it } from "vitest";
import { CARD_BLOCKS } from "#card-blocks/card-blocks.ts";
import { reverse } from "#card-kinds/kinds/reverse.ts";
import { ruleFor } from "#card-kinds/rule-for.ts";
import { CardSettings } from "#card-layout/card-settings.schema.ts";
import { PRESETS } from "#card-layout/presets.ts";
import { resolveLayout } from "#card-layout/resolve-layout.ts";
import { CARD_FIELDS } from "#note/note-fields.ts";
import { renderCard } from "#preview/render-card.ts";
import { createNoteType } from "./create-note-type.ts";

function cards(settings: unknown = {}) {
  const layout = resolveLayout(CardSettings.parse(settings), "de");
  const [forward, reverse] = createNoteType(layout, "de").templates;
  if (!forward || !reverse) {
    throw new Error("Expected two templates");
  }
  return { forward, reverse };
}

/** The blocks of a side, in order. */
function blocks(html: string): string[] {
  return [...html.matchAll(/class="block-(\w+)"/gu)].map(([, id]) => id ?? "");
}

/** Checks that every condition is closed and returns all the names in use. */
function readFields(html: string): string[] {
  const names: string[] = [];
  const open: string[] = [];
  for (const [, kind, name = ""] of html.matchAll(/\{\{([#^/]?)(\w+)\}\}/gu)) {
    names.push(name);
    if (kind === "#" || kind === "^") {
      open.push(name);
    }
    if (kind === "/") {
      expect(open.pop()).toBe(name);
    }
  }
  expect(open).toEqual([]);
  return names;
}

describe("createNoteType", () => {
  it("has one name for all accents of a language", () => {
    expect(createNoteType(PRESETS.intermediate, "de").name).toBe("words2deck German");
    expect(createNoteType(PRESETS.intermediate, "en-GB").name).toBe("words2deck English");
  });

  it("keeps the names of the old templates, so cards can move here with their history", () => {
    expect(createNoteType(PRESETS.intermediate, "de").templates.map(({ name }) => name)).toEqual([
      "Forward",
      "Reverse",
      "Gap",
    ]);
  });

  it("makes a gap card only of a note that asks for it and has the sentence", () => {
    const gap = createNoteType(PRESETS.intermediate, "de").templates[2];
    if (!gap) {
      throw new Error("Expected a template for gap cards");
    }
    const front = (fields: Record<string, string>) =>
      renderCard(gap, { Word: "Haus", Translation: "дім", ...fields }).front;

    expect(front({})).toBe("");
    expect(front({ ExampleMasked: "Das […] ist alt." })).toBe("");
    expect(front({ AddGap: "y" })).toBe("");
    expect(front({ AddGap: "y", ExampleMasked: "Das […] ist alt." })).toContain("Das […] ist alt.");
  });

  it.each(Object.entries(PRESETS))(
    "closes the conditions of %s and uses known fields",
    (_, layout) => {
      for (const { front, back } of createNoteType(layout, "de").templates) {
        expect([...CARD_FIELDS, "FrontSide"]).toEqual(
          expect.arrayContaining([...readFields(front), ...readFields(back)]),
        );
      }
    },
  );

  it("puts the blocks in the order of the settings", () => {
    const { forward } = cards({
      forward: { front: ["audio", "word"], back: ["forms", "senses", "reading"] },
    });

    expect(blocks(forward.front)).toEqual(["audio", "word"]);
    expect(blocks(forward.back)).toEqual(["forms", "senses", "reading"]);
  });

  it("does not repeat on the answer what the question has", () => {
    const { forward } = cards({
      forward: { front: ["word", "reading"], back: ["reading", "senses"] },
    });

    expect(forward.back).toContain("{{FrontSide}}");
    expect(blocks(forward.back)).toEqual(["senses"]);
  });

  it("leaves the question of the reversed card empty without AddReverse", () => {
    expect(cards().reverse.front).toMatch(/^\{\{#AddReverse\}\}[\s\S]*\{\{\/AddReverse\}\}$/u);
  });

  it("does not give the answer away on the reversed card", () => {
    const everything = CARD_BLOCKS.flatMap((block) =>
      ruleFor(block, reverse, "front") === "forbidden" ? [] : block.id,
    );
    const { front } = cards({ reverse: { front: everything } }).reverse;

    for (const field of ["Word", "Examples", "Audio", "Reading", "Forms", "Senses", "Context"]) {
      expect(front).not.toContain(`{{${field}}}`);
    }
  });

  it("puts the styles of the user after ours, so they win", () => {
    const { css } = createNoteType(PRESETS.intermediate, "de");

    expect(createNoteType(PRESETS.intermediate, "de", ".card { color: teal; }\n").css).toBe(
      `${css}\n\n.card { color: teal; }`,
    );
    expect(createNoteType(PRESETS.intermediate, "de", "\n").css).toBe(css);
  });

  it("marks the answers for the styles", () => {
    expect(cards().forward.back).toContain('class="answer forward"');
    expect(cards().reverse.back).toContain('class="answer reverse"');
  });
});
