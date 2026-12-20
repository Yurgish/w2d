import { mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ok } from "@w2d/core";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { openLeftWords } from "./open-left-words.ts";

const bank = { text: "bank", context: "A river bank" };
let folder: string;
let path: string;
beforeEach(async () => {
  vi.useFakeTimers({ now: new Date("2026-12-18T10:00:00Z"), toFake: ["Date"] });
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
  path = join(folder, "left.jsonl");
});
afterEach(async () => {
  vi.useRealTimers();
  await rm(folder, { recursive: true });
});

it("keeps the words that are not finished, with the day of the first try", async () => {
  const left = openLeftWords(path);
  await left.save([{ text: "bank" }, bank, { text: "ordeal" }]);
  vi.setSystemTime(new Date("2026-12-20T10:00:00Z"));
  await left.save([bank]);
  await left.finish({ text: "bank" });
  await left.finish({ text: "ordeal" });

  expect(await openLeftWords(path).list()).toEqual(
    ok([{ word: bank, since: "2026-12-18T10:00:00.000Z" }]),
  );
});

it("takes a finished word again when it is in a new list", async () => {
  const left = openLeftWords(path);
  await left.save([bank]);
  await left.finish(bank);
  await left.save([bank]);
  expect(await left.list()).toMatchObject({ value: [{ word: bank }] });
});

it("deletes the file with the last word", async () => {
  const left = openLeftWords(path);
  await left.save([bank]);
  await left.finish(bank);
  expect(await left.list()).toEqual(ok([]));
  expect(await readdir(folder)).toEqual([]);
  expect(await left.list()).toEqual(ok([]));
});

it("does not lose the words of a broken file", async () => {
  await writeFile(path, "{\n");
  expect(await openLeftWords(path).list()).toMatchObject({ error: { code: "left_words_failed" } });
  expect(await readdir(folder)).toEqual(["left.jsonl"]);
});
