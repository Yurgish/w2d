import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readLines } from "#adapters/lines-file/read-lines.ts";
import { stubAttempt } from "#testing/stub-attempt.ts";
import { Attempt } from "./attempt.schema.ts";
import { openLog } from "./open-log.ts";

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
    const lines = await readLines(path);
    expect(lines.map((line) => Attempt.parse(JSON.parse(line)).context)).toEqual([
      "first",
      "second",
    ]);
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
