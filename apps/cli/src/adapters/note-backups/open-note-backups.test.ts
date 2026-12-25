import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { hashFields } from "@w2d/deck-anki-connect";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { NoteBackup } from "./note-backup.schema.ts";
import { openNoteBackups } from "./open-note-backups.ts";

const at = new Date("2026-12-25T22:44:10.123Z");
const change = {
  id: 7,
  word: "ordeal",
  old: { Senses: "<b>old</b>", W2dMeta: "old meta" },
  next: { Senses: "<b>new</b>", W2dMeta: "new meta" },
};

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
});
afterEach(async () => {
  await rm(folder, { recursive: true });
});

describe("openNoteBackups", () => {
  it("saves everything that is needed to bring the notes back", async () => {
    const saved = await openNoteBackups(join(folder, "new")).add({
      at,
      deck: "English",
      changes: [change],
    });

    const path = join(folder, "new", "2026-12-25T22-44-10-123Z.json");
    expect(saved).toEqual({ ok: true, value: path });
    expect(NoteBackup.parse(JSON.parse(await readFile(path, "utf8")))).toEqual({
      at: at.toISOString(),
      deck: "English",
      notes: [{ id: 7, word: "ordeal", old: change.old, written: hashFields(change.next) }],
    });
  });

  it("keeps the backup of every run", async () => {
    for (const minute of [1, 2, 3, 4, 5]) {
      const later = new Date(at.getTime() + minute * 60_000);
      await openNoteBackups(folder).add({ at: later, deck: "English", changes: [change] });
    }

    expect(await readdir(folder)).toHaveLength(5);
  });

  it("says when the backup cannot be saved", async () => {
    const file = join(folder, "file");
    await writeFile(file, "");

    expect(
      await openNoteBackups(file).add({ at, deck: "English", changes: [change] }),
    ).toMatchObject({ error: { code: "note_backup_failed" } });
  });
});
