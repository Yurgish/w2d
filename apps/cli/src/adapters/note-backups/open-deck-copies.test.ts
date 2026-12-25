import { mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { err, ok } from "@w2d/core";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openDeckCopies } from "./open-deck-copies.ts";

const day = (number: number) => new Date(Date.UTC(2026, 0, number));

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
});
afterEach(async () => {
  await rm(folder, { recursive: true });
});

async function save(path: string) {
  await writeFile(path, "a deck");
  return ok(undefined);
}

describe("openDeckCopies", () => {
  it("gives Anki a full path in a folder that exists, and returns it", async () => {
    const path = join(folder, "new", "2026-01-01T00-00-00-000Z.apkg");

    expect(await openDeckCopies(join(folder, "new")).add(day(1), save)).toEqual(ok(path));
    expect(await readdir(join(folder, "new"))).toEqual(["2026-01-01T00-00-00-000Z.apkg"]);
  });

  it("keeps the last three copies and deletes nothing else", async () => {
    const others = ["2025-01-01T00-00-00-000Z.json", "2025.apkg", "my deck.apkg"];
    await Promise.all(others.map((name) => writeFile(join(folder, name), "")));
    for (const number of [1, 2, 3, 4]) {
      await openDeckCopies(folder).add(day(number), save);
    }

    expect((await readdir(folder)).toSorted()).toEqual(
      [
        ...others,
        "2026-01-02T00-00-00-000Z.apkg",
        "2026-01-03T00-00-00-000Z.apkg",
        "2026-01-04T00-00-00-000Z.apkg",
      ].toSorted(),
    );
  });

  it("keeps the old copies when the new one fails, and nothing of the new one", async () => {
    for (const number of [1, 2, 3]) {
      await openDeckCopies(folder).add(day(number), save);
    }
    const failed = await openDeckCopies(folder).add(day(4), async (path) => {
      await writeFile(path, "a half");
      return err("no deck" as const);
    });

    expect(failed).toEqual(err("no deck"));
    expect(await readdir(folder)).toHaveLength(3);
    expect(await readdir(folder)).toContain("2026-01-01T00-00-00-000Z.apkg");
  });

  it("does not believe in a copy that is not there: Anki may be on another computer", async () => {
    expect(await openDeckCopies(folder).add(day(1), async () => ok(undefined))).toMatchObject({
      error: { code: "note_backup_failed" },
    });
  });
});
