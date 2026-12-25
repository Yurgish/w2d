import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openCardBackups } from "#adapters/card-backups/open-card-backups.ts";
import type { CardsRequest } from "#commands/config/cards/cards-request.types.ts";
import { configureCards } from "#composition/config/configure-cards.ts";
import { openCardsPlayground } from "#dev/cards-check/open-cards-playground.ts";
import { stubTerminal } from "#testing/stub-terminal.ts";

let playground: Awaited<ReturnType<typeof openCardsPlayground>>;
beforeEach(async () => {
  playground = await openCardsPlayground({ byLanguage: { en: { preset: "advanced" } } });
});
afterEach(() => playground.close());

const configure = (request: CardsRequest, ...answers: string[]) =>
  configureCards(request, playground.environment, stubTerminal(...answers).terminal);
const choose = (preset: "minimal" | "advanced") => configure({ kind: "preset", preset });
const undo = (...answers: string[]) => configure({ kind: "undo" }, ...answers);
const undoInScript = () =>
  configureCards({ kind: "undo" }, playground.environment, {
    ...stubTerminal().terminal,
    interactive: false,
  });
const state = (name: string) => ({ value: { result: { state: name } } });
const look = () => structuredClone(playground.look());
const ownCards = async () => (await playground.readConfig()).cards.byLanguage;
async function backupTimes() {
  const saved = await openCardBackups(playground.environment.cardBackupsFolder).read("de");
  return saved.ok ? saved.value.backups.map(({ at }) => at) : [];
}

describe("undoCards", () => {
  it("brings the look and the settings back, and the second time the new ones again", async () => {
    const before = look();
    await choose("minimal");
    const after = look();

    expect(await undo()).toMatchObject({
      value: { result: { state: "restored", isAsSettings: true } },
    });
    expect(look()).toEqual(before);
    expect(await ownCards()).toEqual({ en: { preset: "advanced" } });

    expect(await undo()).toMatchObject(state("restored"));
    expect(look()).toEqual(after);
    expect(await ownCards()).toEqual({ en: { preset: "advanced" }, de: { preset: "minimal" } });
  });

  it("lets the user choose an older change", async () => {
    const before = look();
    await choose("minimal");
    await choose("advanced");
    const [, oldest = ""] = await backupTimes();

    expect(await undo(oldest)).toMatchObject(state("restored"));
    expect(look()).toEqual(before);
  });

  it("takes the last change when nobody can answer", async () => {
    await choose("minimal");
    const minimal = look();
    await choose("advanced");

    expect(await undoInScript()).toMatchObject(state("restored"));
    expect(look()).toEqual(minimal);
  });

  it("goes back and forth between the edits of the user and the new look", async () => {
    playground.look().css += "\n.mine {}";
    const mine = look();
    await configure({ kind: "ask" }, "minimal", "replace");
    const minimal = look();

    await undo();
    expect(look()).toEqual(mine);
    // The edits are in the backups, so there is nothing to ask about.
    expect(await undoInScript()).toMatchObject(state("restored"));
    expect(look()).toEqual(minimal);
  });

  it("does not lose what the user edited after the change", async () => {
    await choose("minimal");
    playground.look().css += "\n.mine {}";
    const mine = look();

    expect(await undoInScript()).toMatchObject(state("edited"));
    expect(await undo("keep")).toMatchObject(state("kept"));
    expect(look()).toEqual(mine);
    expect(await undo("replace")).toMatchObject(state("restored"));
    expect(look()).not.toEqual(mine);
  });

  it("tells when the settings describe another look", async () => {
    await choose("minimal");
    await playground.saveConfig({ forward: { front: ["word"] } });

    expect(await undo()).toMatchObject({
      value: { result: { state: "restored", isAsSettings: false } },
    });
  });

  it("does not touch the cards of a newer version", async () => {
    await choose("minimal");
    playground.look().css = playground.look().css.replace(/w2d:\d+/u, "w2d:999");
    const newer = look();

    expect(await undo()).toMatchObject(state("newer"));
    expect(look()).toEqual(newer);
  });

  it("keeps the settings when Anki is closed", async () => {
    await choose("minimal");
    playground.anki.state.open = false;

    expect(await undo()).toMatchObject(state("failed"));
    expect(await ownCards()).toMatchObject({ de: { preset: "minimal" } });
  });

  it("has nothing to do before the first change", async () => {
    expect(await undo()).toMatchObject({ error: { code: "no_card_backup" } });
  });
});
