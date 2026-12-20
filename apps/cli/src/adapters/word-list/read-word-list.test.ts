import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { err, ok } from "@w2d/core";
import { afterEach, beforeEach, expect, it } from "vitest";
import { parseWordList } from "./parse-word-list.ts";
import { readWordList } from "./read-word-list.ts";

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
});
afterEach(() => rm(folder, { recursive: true }));

const read = async (content: string | Uint8Array) => {
  const path = join(folder, "words.txt");
  await writeFile(path, content);
  return readWordList(path, Readable.from([]));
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
  expect(await readWordList("-", Readable.from([Buffer.from("ordeal\n")]))).toEqual(
    ok([{ text: "ordeal" }]),
  );
});

it("rejects an empty list, another encoding, and a missing file", async () => {
  expect(await read("\n")).toEqual(err({ code: "list_empty" }));
  expect(await read(Buffer.from("\uFEFFслово", "utf16le"))).toMatchObject({
    error: { code: "list_unreadable" },
  });
  expect(await readWordList(join(folder, "no.txt"), Readable.from([]))).toMatchObject({
    error: { code: "list_unreadable" },
  });
});
