import { appendFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openLog } from "#adapters/attempt-log/open-log.ts";
import { stubAttempt, stubNote } from "#testing/stub-attempt.ts";
import { findAttempts } from "./find-attempts.ts";

const warn = vi.fn();
let folder: string;
let path: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
  path = join(folder, "log.jsonl");
});
afterEach(() => rm(folder, { recursive: true }));

describe("findAttempts", () => {
  it("finds by the typed text and by the word on the card, in any case", async () => {
    const log = await openLog(path, 10, warn);
    const attempt = stubAttempt({
      text: "Häuser",
      result: { status: "finished", notes: [stubNote({ word: "das Haus" })] },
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
    expect(await findAttempts(path)).toMatchObject({ error: { code: "log_empty" } });
    expect(await findAttempts(path, "bow")).toMatchObject({
      error: { code: "word_not_in_log", word: "bow" },
    });
  });
});
