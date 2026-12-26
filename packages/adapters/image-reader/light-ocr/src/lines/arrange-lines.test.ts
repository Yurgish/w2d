import { expect, it } from "vitest";
import { arrangeLines } from "./arrange-lines.ts";
import type { TextLine } from "./text-line.types.ts";

const HEIGHT = 20;

function line(text: string, x: number, y: number, width = 200, height = HEIGHT): TextLine {
  return {
    text,
    box: [
      { x, y },
      { x: x + width, y },
      { x: x + width, y: y + height },
      { x, y: y + height },
    ],
  };
}

function turn({ text, box }: TextLine, degrees: number): TextLine {
  const angle = (degrees * Math.PI) / 180;
  const [a, b, c, d] = box.map(({ x, y }) => ({
    x: x * Math.cos(angle) - y * Math.sin(angle),
    y: x * Math.sin(angle) + y * Math.cos(angle),
  })) as [TextLine["box"][0], TextLine["box"][1], TextLine["box"][2], TextLine["box"][3]];
  return { text, box: [a, b, c, d] };
}

it("keeps a dialog of two lines together", () => {
  const dialog = [line("- Where is he?", 100, 800), line("- What's the matter?", 80, 825, 240)];
  expect(arrangeLines(dialog)).toBe("- Where is he?\n- What's the matter?");
});

const column = [
  line("The trial was", 0, 0),
  line("very long.", 0, 24),
  line("She turned", 0, 60),
  line("down the offer.", 0, 84),
  line("Then she left.", 0, 108),
];

it("puts an empty line between paragraphs", () => {
  expect(arrangeLines(column)).toBe(
    "The trial was\nvery long.\n\nShe turned\ndown the offer.\nThen she left.",
  );
});

it("reads a tilted photo in the same way", () => {
  expect(arrangeLines(column.map((item) => turn(item, 8)))).toBe(arrangeLines(column));
});

it("reads the first column to its end, and a heading before both", () => {
  const columns = [
    line("A heading over both", 0, 0, 500),
    line("left one", 0, 25),
    line("right one", 300, 25),
    line("left two", 0, 49),
    line("right two", 300, 49),
    line("left below", 0, 120),
  ];
  expect(arrangeLines(columns)).toBe(
    "A heading over both\n\nleft one\nleft two\n\nleft below\n\nright one\nright two",
  );
});

it("does not mix two bubbles that stand close", () => {
  const bubbles = [
    line("HOW DID PA", 0, 0, 100),
    line("WE SHOULD", 105, 10, 100),
    line("COME UP WITH IT?", 0, 24, 100),
    line("ALL BE DREAMERS!", 105, 34, 100),
  ];
  expect(arrangeLines(bubbles)).toBe("HOW DID PA\nCOME UP WITH IT?\n\nWE SHOULD\nALL BE DREAMERS!");
});

it("keeps a big title apart from the text under it", () => {
  expect(arrangeLines([line("TITLE", 0, 0, 200, 60), line("small text", 0, 62)])).toBe(
    "TITLE\n\nsmall text",
  );
});

it("leaves out lines without a letter or a digit", () => {
  expect(arrangeLines([line("⊕", 0, 0), line("Right.", 0, 100), line("—", 0, 200)])).toBe("Right.");
  expect(arrangeLines([])).toBe("");
});
