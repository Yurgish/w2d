import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { openDeck } from "@w2d/deck-anki-connect";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { NoteBackup } from "#adapters/note-backups/note-backup.schema.ts";
import type { MigrateRequest } from "#commands/migrate/migrate.types.ts";
import { loadDeckSettings } from "#composition/anki/load-deck-settings.ts";
import { openCardsPlayground } from "#dev/cards-check/open-cards-playground.ts";
import { stubAddedWord } from "#testing/stub-added-word.ts";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { migrate } from "./migrate.ts";

const DECK = "German";

let playground: Awaited<ReturnType<typeof openCardsPlayground>>;
beforeEach(async () => {
  playground = await openCardsPlayground({ labels: "learning" });
  await add(DECK, "Haus", "Baum", "Hund");
});
afterEach(() => playground.close());

async function add(deckName: string, ...words: string[]) {
  const { environment, readConfig } = playground;
  const config = await readConfig();
  const settings = await loadDeckSettings(config, environment);
  const deck = await openDeck({ ...config.anki, deck: deckName }, settings);
  for (const word of words) {
    const { analysis, pronunciation } = stubAddedWord(word);
    await (deck.ok &&
      deck.value.add({
        analysis: { ...analysis, detectedLanguage: "de" },
        pronunciation,
        input: { text: word },
      }));
  }
}

/** Now the labels must be in Ukrainian, so all the notes are out of date. */
const changeSettings = () => playground.saveConfig({ labels: "native" });

function run(
  request: Partial<MigrateRequest> = {},
  answers: (string | boolean)[] = [true],
  interactive = true,
) {
  const { terminal, notes } = stubTerminal(...answers);
  const result = migrate(
    { yes: false, undo: false, deck: DECK, ...request },
    playground.environment,
    {
      ...terminal,
      interactive,
    },
  );
  return Object.assign(result, { shown: notes });
}

const fieldOf = (word: string, name: string) => playground.anki.note(word).fields[name];
const partsOfSpeech = () => ["Haus", "Baum", "Hund"].map((word) => fieldOf(word, "PartOfSpeech"));
const backups = async () =>
  (await readdir(playground.environment.noteBackupsFolder).catch((): string[] => [])).toSorted();

describe("w2d migrate", () => {
  it("updates the old notes, and the next run has nothing to do", async () => {
    await changeSettings();

    expect(await run()).toMatchObject({ value: { state: "updated", count: 3 } });
    expect(partsOfSpeech()).toEqual(["іменник", "іменник", "іменник"]);
    expect(await run()).toEqual({ ok: true, value: { state: "current" } });
    expect(await backups()).toHaveLength(2);
  });

  it("shows what will change before it asks", async () => {
    await changeSettings();
    const running = run();
    await running;

    const [plan = ""] = running.shown;
    expect(plan).toContain("3 of 3");
    expect(plan).toContain("Nomen");
    expect(plan).toContain("іменник");
  });

  it("saves both copies before the first change", async () => {
    await changeSettings();
    await run();

    const { actions } = playground.anki.state;
    expect(actions.indexOf("exportPackage")).toBeGreaterThan(-1);
    expect(actions.indexOf("exportPackage")).toBeLessThan(actions.indexOf("updateNoteFields"));
    const [copy, json = ""] = (await backups()).toSorted();
    expect(copy).toMatch(/\.apkg$/u);
    const saved = await readFile(join(playground.environment.noteBackupsFolder, json), "utf8");
    expect(NoteBackup.parse(JSON.parse(saved))).toMatchObject({
      deck: DECK,
      notes: [{ word: "Haus", old: { PartOfSpeech: "Nomen" } }, { word: "Baum" }, { word: "Hund" }],
    });
  });

  it("leaves a field that the user has edited, in every run", async () => {
    playground.anki.note("Baum").fields.Senses = "mine";
    await changeSettings();
    const running = run();
    await running;

    expect(running.shown[0]).toContain('"Baum" (Senses)');
    await playground.saveConfig({ labels: "english" });
    await run();
    expect(fieldOf("Baum", "Senses")).toBe("mine");
    expect(partsOfSpeech()).toEqual(["noun", "noun", "noun"]);
  });

  it("does not write over an edit that the user made during the question", async () => {
    await changeSettings();
    const { terminal } = stubTerminal();
    const editing = {
      ...terminal,
      confirm: async () => {
        playground.anki.note("Baum").fields.Senses = "mine";
        return { ok: true as const, value: undefined };
      },
    };
    await migrate({ yes: false, undo: false, deck: DECK }, playground.environment, editing);

    expect(fieldOf("Baum", "Senses")).toBe("mine");
    expect(fieldOf("Haus", "Senses")).toContain("іменник");
  });

  it("does not touch other decks", async () => {
    await add("Other", "Katze");
    await changeSettings();
    await run();

    expect(fieldOf("Katze", "PartOfSpeech")).toBe("Nomen");
  });

  it("names the notes that it cannot read or that are newer", async () => {
    playground.anki.note("Haus").fields.SenseData = "";
    playground.anki.note("Baum").fields.W2dMeta = '{"v":99}';
    await changeSettings();
    const running = run();

    expect(await running).toMatchObject({ value: { count: 1 } });
    expect(running.shown[0]).toMatch(/cannot be read.*"Haus"/u);
    expect(running.shown[0]).toMatch(/newer version.*"Baum".*Update w2d/u);
    expect(partsOfSpeech()).toEqual(["Nomen", "Nomen", "іменник"]);
  });

  it("says when there are no notes", async () => {
    expect(await run({ deck: "Empty" })).toMatchObject({ value: { state: "no_notes" } });
  });
});

describe("nothing changes in Anki", () => {
  beforeEach(changeSettings);
  const expectNoChange = () => {
    expect(playground.anki.state.actions).not.toContain("updateNoteFields");
    expect(partsOfSpeech()).toEqual(["Nomen", "Nomen", "Nomen"]);
  };

  it("when the user says no", async () => {
    expect(await run({}, [false])).toMatchObject({ error: { code: "cancelled" } });
    expect(await backups()).toEqual([]);
    expectNoChange();
  });

  it("without a terminal, unless --yes is there", async () => {
    const running = run({}, [], false);
    expect(await running).toMatchObject({ error: { code: "confirmation_missing" } });
    expect(running.shown[0]).toContain("3 of 3");
    expectNoChange();

    expect(await run({ yes: true }, [], false)).toMatchObject({ value: { state: "updated" } });
  });

  it("when Anki does not save the copy of the deck", async () => {
    playground.anki.state.exports = false;

    expect(await run()).toMatchObject({ error: { code: "note_backup_failed" } });
    expectNoChange();
  });

  it("when the folder for the copies cannot be used", async () => {
    const { noteBackupsFolder } = playground.environment;
    await mkdir(dirname(noteBackupsFolder), { recursive: true });
    await writeFile(noteBackupsFolder, "");

    expect(await run()).toMatchObject({ error: { code: "note_backup_failed" } });
    expectNoChange();
  });

  it("when Anki is closed", async () => {
    playground.anki.state.open = false;

    expect(await run()).toMatchObject({ value: { state: "failed" } });
    expectNoChange();
  });
});

it("stops when Anki stops, and the next run updates the rest", async () => {
  await changeSettings();
  const { state } = playground.anki;
  state.onUpdate = () => {
    state.open = false;
  };

  expect(await run()).toMatchObject({
    value: { state: "stopped", problem: { word: "Haus", total: 3 } },
  });
  state.open = true;
  state.onUpdate = () => undefined;
  expect(await run()).toMatchObject({ value: { state: "updated", count: 2 } });
  expect(partsOfSpeech()).toEqual(["іменник", "іменник", "іменник"]);
});

describe("w2d migrate --undo", () => {
  const undo = (answers: string[] = [], interactive = true) =>
    run({ undo: true }, answers, interactive);
  const texts = () =>
    ["Haus", "Baum", "Hund"].map((word) => ({ ...playground.anki.note(word).fields }));

  it("brings the old texts back, and the notes can be updated again", async () => {
    const before = texts();
    await changeSettings();
    await run();

    expect(await undo()).toEqual({
      ok: true,
      value: { state: "undone", count: 3, changedLater: [], deleted: [] },
    });
    expect(texts()).toEqual(before);
    expect(await undo()).toMatchObject({ value: { state: "undone", count: 0 } });
    expect(await run()).toMatchObject({ value: { state: "updated", count: 3 } });
  });

  it("leaves a field that the user changed after the run", async () => {
    await changeSettings();
    await run();
    playground.anki.note("Baum").fields.Senses = "mine";

    expect(await undo()).toMatchObject({
      value: { count: 3, changedLater: [{ word: "Baum", fields: ["Senses"] }] },
    });
    expect(fieldOf("Baum", "Senses")).toBe("mine");
    expect(partsOfSpeech()).toEqual(["Nomen", "Nomen", "Nomen"]);
  });

  it("names a deleted note and brings back the others", async () => {
    await changeSettings();
    await run();
    playground.anki.deleteNote("Baum");

    expect(await undo()).toMatchObject({ value: { count: 2, deleted: ["Baum"] } });
    expect(fieldOf("Hund", "PartOfSpeech")).toBe("Nomen");
  });

  it("takes the last run in a script, and asks which one in a terminal", async () => {
    await changeSettings();
    await run();
    await playground.saveConfig({ labels: "english" });
    await run();

    expect(await undo([], false)).toMatchObject({ value: { count: 3 } });
    expect(partsOfSpeech()).toEqual(["іменник", "іменник", "іменник"]);

    const [oldest = ""] = (await backups()).filter((name) => name.endsWith(".json"));
    const saved = await readFile(join(playground.environment.noteBackupsFolder, oldest), "utf8");
    const { at } = NoteBackup.parse(JSON.parse(saved));
    expect(await undo([at])).toMatchObject({ value: { count: 3 } });
    expect(partsOfSpeech()).toEqual(["Nomen", "Nomen", "Nomen"]);
  });

  it("goes on with the rest after Anki has stopped", async () => {
    await changeSettings();
    await run();
    const { state } = playground.anki;
    state.onUpdate = () => {
      state.open = false;
    };
    expect(await undo()).toMatchObject({ value: { state: "undo_stopped" } });

    state.open = true;
    state.onUpdate = () => undefined;
    expect(await undo()).toMatchObject({ value: { state: "undone", count: 2 } });
    expect(partsOfSpeech()).toEqual(["Nomen", "Nomen", "Nomen"]);
  });

  it("does not undo a run in another deck", async () => {
    await changeSettings();
    await run();

    expect(await run({ undo: true, deck: "Other" })).toMatchObject({
      error: { code: "no_note_backup" },
    });
  });

  it("does not undo an older run when it cannot read the last one", async () => {
    await changeSettings();
    await run();
    const { noteBackupsFolder } = playground.environment;
    await writeFile(join(noteBackupsFolder, "2999-01-01T00-00-00-000Z.json"), "{");

    expect(await undo()).toMatchObject({ error: { code: "note_backup_unreadable" } });
    expect(partsOfSpeech()).toEqual(["іменник", "іменник", "іменник"]);
  });
});
