import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { err, ok } from "@w2d/core";
import { afterEach, beforeEach, expect, it } from "vitest";
import { parseWordList } from "./parse-word-list.ts";
import { readListText } from "./read-list-text.ts";
import { formattedListPath, writeWordList } from "./write-word-list.ts";

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
});
afterEach(() => rm(folder, { recursive: true }));

const read = async (content: string | Uint8Array) => {
  const path = join(folder, "words.txt");
  await writeFile(path, content);
  const text = await readListText(path, Readable.from([]));
  return text.ok ? parseWordList(text.value) : text;
};

it("reads a word or a phrase from each line, with its sentence", async () => {
  expect(
    await read("\uFEFFordeal\r\n\r\n give  up \r\nbank | We sat on the bank | quietly\r\n"),
  ).toEqual(
    ok([
      { text: "ordeal" },
      { text: "give up" },
      { text: "bank", context: "We sat on the bank | quietly" },
    ]),
  );
});

it("takes a repeated line once, but not the same word in another sentence", () => {
  expect(parseWordList("bank\nbank\nbank | A river bank")).toEqual(
    ok([{ text: "bank" }, { text: "bank", context: "A river bank" }]),
  );
});

it("names the line that has no word", () => {
  expect(parseWordList("ordeal\n| We sat on the bank")).toEqual(
    err({ code: "list_line_without_word", line: 2 }),
  );
});

it("reads the input of the program", async () => {
  expect(await readListText("-", Readable.from([Buffer.from("ordeal\n")]))).toEqual(ok("ordeal\n"));
});

it("rejects an empty list, another encoding, and a missing file", async () => {
  expect(await read("\n")).toEqual(err({ code: "list_empty" }));
  expect(await read(Buffer.from("\uFEFFслово", "utf16le"))).toMatchObject({
    error: { code: "list_unreadable" },
  });
  expect(await read(Buffer.from("PK\u0003\u0004\u0000\u0000word/document.xml"))).toMatchObject({
    error: { code: "list_unreadable", detail: expect.stringContaining("not a text file") },
  });
  expect(await readListText(join(folder, "no.txt"), Readable.from([]))).toMatchObject({
    error: { code: "list_unreadable" },
  });
});

it("writes a list that reads back the same, and keeps an existing file", async () => {
  const words = [{ text: "give up" }, { text: "bank", context: "We sat on the bank" }];
  const path = formattedListPath(join(folder, "notes.md"));
  expect(path).toBe(join(folder, "notes.w2d.txt"));

  expect(await writeWordList(path, words, { overwrite: false })).toEqual(ok(undefined));
  const text = await readListText(path, Readable.from([]));
  expect(text.ok && parseWordList(text.value)).toEqual(ok(words));

  expect(await writeWordList(path, words, { overwrite: false })).toEqual(
    err({ code: "list_exists", path }),
  );
  expect(await writeWordList(path, words, { overwrite: true })).toEqual(ok(undefined));
});
