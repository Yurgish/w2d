import { expect, it } from "vitest";
import { previewFiles } from "./preview-files.ts";

const files = previewFiles("de");

it("writes the page and the parts of one card for Anki", () => {
  expect(Object.keys(files)).toEqual(["preview.html", "front.html", "back.html", "style.css"]);
  expect(files["preview.html"]).toContain("die Bank");
});

it("fills the card in, so it can be pasted into any note type", () => {
  // Anki refuses a template without a field, so one of the Basic note type stays.
  expect(files["front.html"].match(/\{\{\w+\}\}/gu)).toEqual(["{{Front}}"]);
  expect(files["back.html"]).not.toContain("{{");
  expect(files["back.html"]).toContain("банк");
  expect(files["style.css"]).toContain(".sense-body");
});
