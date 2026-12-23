import { stripVTControlCharacters } from "node:util";
import type { AddedWord, WordPronunciation } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { expect, it } from "vitest";
import { stubAddedWord } from "#testing/stub-added-word.ts";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { showListProgress } from "./show-list-progress.ts";

it("counts the seconds of a pause down and then shows the words again", async () => {
  const { terminal, shown } = stubTerminal();
  const progress = showListProgress(terminal, false);
  progress.update({ done: 1, active: [{ text: "bow" }], waiting: 0, total: 3 });
  await progress.pause(1200);

  const seconds = shown.flatMap((text) => /in (\d+) s$/u.exec(text)?.[1] ?? []);
  expect([...new Set(seconds)]).toEqual(["2", "1"]);
  expect(shown.at(-1)).toBe("1 of 3 · bow");
});

it("keeps the lines of other words until the question is answered", async () => {
  const { terminal, lines } = stubTerminal();
  const progress = showListProgress(terminal, false);
  await progress.asking({ text: "recieve" }, async () => {
    progress.finish({ text: "bow" }, { kind: "added", notes: [stubAddedWord("bow")] });
    expect(lines).toEqual([]);
  });
  expect(lines).toHaveLength(1);
});

const withAudio = (word: string, hasAudio: boolean): AddedWord => {
  const pronunciation: WordPronunciation = {
    transcription: err("not_found"),
    audio: hasAudio
      ? ok({
          value: {
            data: new Uint8Array(),
            extension: "mp3",
            author: null,
            license: null,
            pageUrl: null,
            synthetic: false,
          },
          source: "wikimedia",
          accent: null,
          substitutions: [],
        })
      : err("not_found"),
  };
  return { ...stubAddedWord(word), pronunciation };
};

it("explains the marks once and keeps the words in one column after the audio mark", () => {
  const { terminal, notes, lines } = stubTerminal();
  const progress = showListProgress(terminal, true);
  progress.finish({ text: "slur" }, { kind: "added", notes: [withAudio("slur", true)] });
  progress.finish({ text: "gestalt" }, { kind: "added", notes: [withAudio("gestalt", false)] });
  progress.finish({ text: "bank" }, { kind: "known" });

  expect(notes.map((note) => stripVTControlCharacters(note))).toEqual([
    "✓ added | – in deck | ✗ failed | ? will ask later | ♪ has audio",
  ]);
  expect(lines.map((line) => stripVTControlCharacters(line))).toEqual([
    "done ♪ slur  переклад",
    "done   gestalt  переклад",
    "skipped   bank  already in the deck",
  ]);
});

it("has no audio column when the pronunciation is not looked up, and no legend without a terminal", () => {
  const { terminal, notes, lines } = stubTerminal();
  const progress = showListProgress({ ...terminal, interactive: false }, false);
  progress.finish({ text: "slur" }, { kind: "added", notes: [withAudio("slur", true)] });

  expect(notes).toEqual([]);
  expect(lines.map((line) => stripVTControlCharacters(line))).toEqual(["done slur  переклад"]);
});
