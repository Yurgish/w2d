import { expect, it } from "vitest";
import { formatList } from "./format-list.ts";
import { htmlToLines } from "./html-to-lines.ts";

it("reads back what formatList wrote", () => {
  for (const items of [["бігати, бігти"], ["R&D", "a < b"]]) {
    expect(htmlToLines(formatList(items))).toEqual(items);
  }
});

it("reads a field edited by hand", () => {
  expect(htmlToLines("бігати<br><div><b>керувати</b>&nbsp;</div>")).toEqual(["бігати", "керувати"]);
});
