import { expect, it } from "vitest";
import { splitIntoSentences } from "./split-into-sentences.ts";

it.each([
  ["She set off\nat dawn. It was cold.", ["She set off at dawn.", "It was cold."]],
  ["Die Prü-\nfung war schwer.", ["Die Prüfung war schwer."]],
  ["Nord-\nSüd und\r\nOst", ["Nord- Süd und Ost"]],
  ["A Title\n\nThe text starts here.", ["A Title", "The text starts here."]],
  ["私 は 学生\nです。 本 を 読む。", ["私は学生です。", "本を読む。"]],
  [" \n\n ", []],
])("splits %j", (text, sentences) => {
  expect(splitIntoSentences(text)).toEqual(sentences);
});
