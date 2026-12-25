import { readFile } from "node:fs/promises";
import {
  CARD_KINDS,
  PRESET_IDS,
  resolveLabels,
  resolveLayout,
  SENSE_PARTS,
  sideChoices,
} from "@w2d/deck-anki-connect";
import { describe, expect, it } from "vitest";
import { Config } from "./config.schema.ts";

const docs = await readFile(new URL("../../../docs/settings.md", import.meta.url), "utf8");
const profile = { nativeLang: "uk", learningLang: "en" };

/** The rows of the table under this heading, without its header. */
function table(heading: string): string[][] {
  const section = docs.split(`### ${heading}\n`)[1]?.split("\n#")[0] ?? "";
  const [, , ...rows] = section.split("\n").filter((line) => line.startsWith("|"));
  return rows.map((row) =>
    row
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim()),
  );
}

/** The names in a cell, e.g. `word` `audio`. */
const ids = (cell = "") => [...cell.matchAll(/`(\w+)`/gu)].map(([, id]) => id ?? "");
const layout = (cards: unknown) => resolveLayout(Config.parse({ profile, cards }).cards, "en");
const isAccepted = (cards: unknown) => Config.safeParse({ profile, cards }).success;

const SIDES = [
  ["forward", "front"],
  ["forward", "back"],
  ["reverse", "front"],
  ["reverse", "back"],
] as const;

describe("the docs of cards", () => {
  it("has examples that work, the first one with the default values", () => {
    const examples = [...docs.matchAll(/```json\n([\s\S]*?)```/gu)].flatMap(([, text = ""]) =>
      text.includes('"cards"') ? text : [],
    );
    const [defaults = "", cards = ""] = examples;

    expect(layout(Config.parse(JSON.parse(defaults)).cards)).toEqual(layout({}));
    // This one is only a part of the file.
    expect(isAccepted(JSON.parse(`{${cards}}`).cards)).toBe(true);
  });

  it("names all blocks and all parts", () => {
    const blocks = new Set(
      CARD_KINDS.flatMap((card) =>
        (["front", "back"] as const).flatMap((side) =>
          Object.values(sideChoices(card, side)).flat(),
        ),
      ),
    );

    expect(new Set(table("Blocks").map(([id]) => ids(id)[0]))).toEqual(blocks);
    expect(table("Parts of a meaning").map(([id]) => ids(id)[0])).toEqual(
      SENSE_PARTS.map(({ id }) => id),
    );
  });

  it.each(SIDES)("says which blocks can be on %s.%s", (card, side) => {
    const column = 2 + SIDES.findIndex(([id, name]) => id === card && name === side);
    const rows = table("Blocks").map((row) => ({ id: ids(row[0])[0] ?? "", rule: row[column] }));
    const always = rows.flatMap(({ id, rule }) => (rule === "always" ? id : []));

    for (const { id, rule } of rows) {
      const others = always.filter((other) => other !== id);
      expect(isAccepted({ [card]: { [side]: [...others, id] } }), id).toBe(rule !== "–");
      expect(isAccepted({ [card]: { [side]: others } }), id).toBe(rule !== "always");
    }
  });

  it.each(PRESET_IDS)("lists the preset %s", (preset) => {
    const column = 1 + PRESET_IDS.indexOf(preset);
    const lists = table("Presets").map((row) => ids(row[column]));
    const { forward, reverse, senses, folded } = layout({ preset });
    const labels = resolveLabels({ preset }, "en");

    expect(lists).toEqual([
      forward.front,
      forward.back,
      reverse.front,
      reverse.back,
      senses,
      folded,
      [labels],
    ]);
  });
});
