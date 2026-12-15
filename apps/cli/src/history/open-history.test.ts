import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openHistory } from "./open-history.ts";

const warn = vi.fn();
let folder: string;
let path: string;
beforeEach(async () => {
  warn.mockReset();
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
  path = join(folder, "history");
});
afterEach(() => rm(folder, { recursive: true }));

describe("openHistory", () => {
  it("keeps lines between runs and moves a repeated one to the end", async () => {
    const first = await openHistory(path, 10, warn);
    for (const line of ["ordeal", "bank | We sat on the river bank", "ordeal"]) {
      await first.add(line);
    }
    const expected = ["bank | We sat on the river bank", "ordeal"];
    expect(first.entries()).toEqual(expected);
    expect((await openHistory(path, 10, warn)).entries()).toEqual(expected);
    expect(warn).not.toHaveBeenCalled();
  });

  it("keeps the lines of two windows", async () => {
    const one = await openHistory(path, 10, warn);
    const two = await openHistory(path, 10, warn);
    await one.add("ordeal");
    await two.add("bank");
    expect((await openHistory(path, 10, warn)).entries()).toEqual(["ordeal", "bank"]);
  });

  it("shortens the file only when it is over twice the limit", async () => {
    await writeFile(path, "a\nb\nc\nd\n");
    expect((await openHistory(path, 2, warn)).entries()).toEqual(["c", "d"]);
    expect(await readFile(path, "utf8")).toBe("a\nb\nc\nd\n");

    await writeFile(path, "a\nb\nc\nd\ne\n");
    expect((await openHistory(path, 2, warn)).entries()).toEqual(["d", "e"]);
    expect(await readFile(path, "utf8")).toBe("d\ne\n");
    expect(await readdir(folder)).toEqual(["history"]);
  });

  it("does not touch the file when the limit is 0", async () => {
    await writeFile(path, "old\n");
    const history = await openHistory(path, 0, warn);
    await history.add("ordeal");
    await history.add("bank");
    expect(history.entries()).toEqual(["ordeal", "bank"]);
    expect(await readFile(path, "utf8")).toBe("old\n");
  });

  it("warns once and goes on in memory when the file cannot be used", async () => {
    const history = await openHistory(folder, 10, warn);
    await history.add("ordeal");
    await history.add("bank");
    expect(history.entries()).toEqual(["ordeal", "bank"]);
    expect(warn).toHaveBeenCalledOnce();
  });
});
