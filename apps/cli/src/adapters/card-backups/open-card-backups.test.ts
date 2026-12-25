import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { hashLook } from "@w2d/deck-anki-connect";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openCardBackups } from "./open-card-backups.ts";

const look = (css: string) => ({ templates: [{ name: "Forward", front: "f", back: "b" }], css });
const change = (from: string, to: string) => ({
  old: { look: look(from), cards: { preset: "advanced" as const } },
  next: look(to),
});

let folder: string;
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: 0 });
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
});
afterEach(async () => {
  vi.useRealTimers();
  await rm(folder, { recursive: true });
});

/** The styles of the backups, the newest first. */
async function styles(language: string): Promise<string[]> {
  const saved = await openCardBackups(folder).read(language);
  return saved.ok ? saved.value.backups.map((backup) => backup.look.css) : [];
}

async function changeThrough(...looks: string[]) {
  for (const [index, from] of looks.slice(0, -1).entries()) {
    vi.advanceTimersByTime(1000);
    await openCardBackups(folder).add("de", change(from, looks[index + 1] ?? ""));
  }
}

describe("openCardBackups", () => {
  it("keeps the last three looks and what was written after them", async () => {
    await changeThrough("1", "2", "3", "4", "5");

    expect(await styles("de")).toEqual(["4", "3", "2"]);
    expect(await openCardBackups(folder).read("de")).toMatchObject({
      value: { written: hashLook(look("5")), backups: [{ cards: { preset: "advanced" } }, {}, {}] },
    });
  });

  it("has the same backups for all accents, but not for other languages", async () => {
    await changeThrough("1", "2");

    expect(await styles("de-AT")).toEqual(["1"]);
    expect(await styles("en")).toEqual([]);
  });

  it("puts the look that was there in place of the restored one", async () => {
    await changeThrough("1", "2", "3");
    const saved = await openCardBackups(folder).read("de");
    const oldest = saved.ok ? saved.value.backups[1] : undefined;
    if (!oldest) {
      throw new Error("Expected two backups");
    }
    vi.advanceTimersByTime(1000);
    await openCardBackups(folder).add("de", { ...change("3", "1"), restores: oldest });

    expect(await styles("de")).toEqual(["3", "2"]);
  });

  it("says when the backup cannot be saved", async () => {
    const file = join(folder, "file");
    await writeFile(file, "");

    expect(await openCardBackups(file).add("de", change("1", "2"))).toMatchObject({
      error: { code: "card_backup_failed", path: join(file, "de.json") },
    });
  });

  it("keeps the look when its settings are not known any more", async () => {
    const backup = { at: "2026-01-01T00:00:00.000Z", look: look("1"), cards: { preset: "gone" } };
    await writeFile(join(folder, "de.json"), JSON.stringify({ backups: [backup] }));

    expect(await openCardBackups(folder).read("de")).toEqual({
      ok: true,
      value: { backups: [{ ...backup, cards: null }] },
    });
  });

  it("does not replace a file that it cannot read", async () => {
    await writeFile(join(folder, "de.json"), "{");

    expect(await openCardBackups(folder).add("de", change("1", "2"))).toMatchObject({
      error: { code: "card_backup_failed" },
    });
  });
});
