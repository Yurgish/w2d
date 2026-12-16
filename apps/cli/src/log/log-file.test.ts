import { appendFile, mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { findAttempts } from "./find-attempts.ts";
import { openLog } from "./open-log.ts";
import { stubAttempt } from "./stub-attempt.ts";

const warn = vi.fn();
let folder: string;
let path: string;
beforeEach(async () => {
  warn.mockReset();
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
  path = join(folder, "log.jsonl");
});
afterEach(() => rm(folder, { recursive: true }));

describe("openLog", () => {
  it("keeps the attempts of two windows", async () => {
    const one = await openLog(path, 10, warn);
    const two = await openLog(path, 10, warn);
    await one.add(stubAttempt({ context: "first" }));
    await two.add(stubAttempt({ context: "second" }));
    expect(await findAttempts(path, "bow")).toMatchObject({
      value: [{ context: "first" }, { context: "second" }],
    });
  });

  it("shortens the file at the start", async () => {
    const log = await openLog(path, 1, warn);
    for (const text of ["a", "b", "c"]) {
      await log.add(stubAttempt({ text }));
    }
    await openLog(path, 1, warn);
    expect(await readFile(path, "utf8")).toBe(`${JSON.stringify(stubAttempt({ text: "c" }))}\n`);
  });

  it("creates no file when the limit is 0", async () => {
    const log = await openLog(path, 0, warn);
    await log.add(stubAttempt());
    expect(await readdir(folder)).toEqual([]);
  });

  it("warns once when the file cannot be used", async () => {
    const log = await openLog(folder, 10, warn);
    await log.add(stubAttempt());
    await log.add(stubAttempt());
    expect(warn).toHaveBeenCalledOnce();
  });
});

describe("findAttempts", () => {
  it("finds by the typed text and by the word on the card, in any case", async () => {
    const log = await openLog(path, 10, warn);
    const attempt = stubAttempt({
      text: "Häuser",
      result: { status: "added", word: "das Haus", deck: "German", pronunciation: null },
    });
    await log.add(attempt);
    for (const word of ["häuser", "Das Haus"]) {
      expect(await findAttempts(path, word)).toMatchObject({ value: [{ text: "Häuser" }] });
    }
  });

  it("returns the last attempt without a word and skips damaged lines", async () => {
    const log = await openLog(path, 10, warn);
    await log.add(stubAttempt({ text: "old" }));
    await log.add(stubAttempt({ text: "new" }));
    await appendFile(path, '{"v":1,"at\n{"v":99}\n');
    const found = await findAttempts(path);
    expect(found).toMatchObject({ value: [{ text: "new" }] });
    expect(found.ok && found.value).toHaveLength(1);
  });

  it("says that there is nothing", async () => {
    expect(await findAttempts(path)).toMatchObject({ error: { code: "log" } });
    expect(await findAttempts(path, "bow")).toMatchObject({
      error: { message: '"bow" is not in the log' },
    });
  });
});
