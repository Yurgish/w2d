import { expect, it } from "vitest";
import { keepClearText } from "./keep-clear-text.ts";

/** The answer of the engine for lines like "Not:95 because:95". An empty line starts a paragraph. */
function table(text: string): string {
  const rows = text.split("\n\n").flatMap((paragraph, block) =>
    paragraph.split("\n").flatMap((line, index) => [
      `4\t1\t${block}\t1\t${index}\t0\t0\t0\t9\t9\t-1\t`,
      ...line.split(" ").map((word, position) => {
        const [, letters, confidence] = /^(.+):(\d+)$/u.exec(word) ?? [];
        return `5\t1\t${block}\t1\t${index}\t${position}\t0\t0\t9\t9\t${confidence}\t${letters}`;
      }),
    ]),
  );
  return `${rows.join("\n")}\n`;
}

it("finds the subtitles among the branches and windows of a film", () => {
  const film = [
    "A:7 I:25 -:77 Ed:29 ::0 ven:21 £:0",
    "SE:16 \\:92 wi:1 ::2 A:31",
    ".:18 —:69 RN:48 AE:12 i:48 £3:13 ):0",
    "x:6 es:31 Sag:0 a:28 .:79 r:0 A:95 4:94",
    "(fy:34 -:91 Not:95 because:95 you:96 wanted:96 to?:96",
    "BITS:28 yp:24 4:81 -:42 Right.:82",
  ].join("\n");

  expect(keepClearText(table(film))).toBe("- Not because you wanted to?\nRight.");
});

it("keeps an unclear word next to the clear ones", () => {
  expect(keepClearText(table("standen.:59 Danach:96 vvir:20 a:9 gingen:96 Geschaft:31"))).toBe(
    "standen. Danach vvir a gingen Geschaft",
  );
});

it.each([
  ["No.:93", "No."],
  ["I:91 do:95", "I do"],
  ["本:80 を:75", "本 を"],
])("keeps the short line %s", (line, text) => {
  expect(keepClearText(table(line))).toBe(text);
});

it("keeps the borders of paragraphs, but not the ones without text", () => {
  expect(keepClearText(table("First:95\nline:95\n\nEE:20 a:70\n\nSecond:95"))).toBe(
    "First\nline\n\nSecond",
  );
});

it("gives an empty text when nothing is clear", () => {
  expect(keepClearText(table("Pongo:24 dos:0 &:74"))).toBe("");
  expect(keepClearText("")).toBe("");
});
