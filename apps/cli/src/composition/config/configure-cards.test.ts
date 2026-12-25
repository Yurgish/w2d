import { readFile, writeFile } from "node:fs/promises";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openCardBackups } from "#adapters/card-backups/open-card-backups.ts";
import type { CardsRequest } from "#commands/config/cards/cards-request.types.ts";
import { GERMAN, openCardsPlayground } from "#dev/cards-check/open-cards-playground.ts";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { configureCards } from "./configure-cards.ts";

let playground: Awaited<ReturnType<typeof openCardsPlayground>>;
beforeEach(async () => {
  playground = await openCardsPlayground({ byLanguage: { de: { labels: "native" } } });
});
afterEach(() => playground.close());

const open = vi.fn<(path: string) => void>();
const configure = (request: CardsRequest, ...answers: string[]) =>
  configureCards(request, playground.environment, stubTerminal(...answers).terminal, open);

const minimal: CardsRequest = { kind: "preset", preset: "minimal" };
const outcome = (state: string) => ({
  value: { kind: "cards", noteType: GERMAN, result: { state } },
});
const forward = () => playground.look().templates.Forward?.Front;

describe("a preset", () => {
  it("is saved for the language and changes the cards in Anki", async () => {
    expect(forward()).toContain("{{Examples}}");

    expect(await configure(minimal)).toMatchObject(outcome("updated"));
    expect((await playground.readConfig()).cards.byLanguage).toEqual({
      de: { preset: "minimal", labels: "native" },
    });
    expect(forward()).not.toContain("{{Examples}}");
    expect(await configure(minimal)).toMatchObject(outcome("current"));
  });

  it("is saved for later when Anki is closed", async () => {
    playground.anki.state.open = false;
    expect(await configure(minimal)).toMatchObject(outcome("failed"));

    playground.anki.state.open = true;
    expect(await configure({ kind: "apply" })).toMatchObject(outcome("updated"));
    expect(forward()).not.toContain("{{Examples}}");
  });

  it("waits for the first word when Anki has no cards yet", async () => {
    playground.anki.models.clear();

    expect(await configure(minimal)).toMatchObject(outcome("missing"));
    expect(playground.anki.models.size).toBe(0);
  });
});

describe("the questions", () => {
  it("come after a page with the user's own styles", async () => {
    await writeFile(playground.environment.cardStylesPath, ".card { color: teal; }");

    expect(await configure({ kind: "ask" }, "minimal", "native")).toMatchObject(outcome("updated"));
    const page = await readFile(open.mock.calls[0]?.[0] ?? "", "utf8");
    expect(page).toContain("color: teal");
    expect(page).toContain("die Bank");
  });

  it("change nothing when the user cancels", async () => {
    const before = structuredClone(playground.look());

    expect(await configure({ kind: "ask" })).toMatchObject({ ok: false });
    expect(playground.look()).toEqual(before);
    expect((await playground.readConfig()).cards.byLanguage).toEqual({ de: { labels: "native" } });
  });
});

describe("--apply", () => {
  it("brings in what the user changed in the settings and the styles", async () => {
    await playground.saveConfig({ forward: { front: ["word"] } });
    await writeFile(playground.environment.cardStylesPath, ".card { color: teal; }");

    expect(await configure({ kind: "apply" })).toMatchObject(outcome("updated"));
    expect(forward()).not.toContain("{{Audio}}");
    expect(playground.look().css).toContain("color: teal");
  });
});

describe("cards that the user edited in Anki", () => {
  const edit = () => {
    playground.look().css += "\n.mine {}";
  };
  const change = (...answers: string[]) =>
    configure({ kind: "ask" }, "minimal", "native", ...answers);

  it.each([["keep"], []])("stay unless the user agrees to replace them", async (...answers) => {
    edit();
    const before = structuredClone(playground.look());

    expect(await change(...answers)).toMatchObject(outcome("kept"));
    expect(playground.look()).toEqual(before);
  });

  it("are in the backup after the user replaces them", async () => {
    edit();
    const { css } = playground.look();

    expect(await change("replace")).toMatchObject(outcome("updated"));
    expect(playground.look().css).not.toContain(".mine");
    expect(
      await openCardBackups(playground.environment.cardBackupsFolder).read("de"),
    ).toMatchObject({ value: { backups: [{ look: { css }, cards: { labels: "native" } }] } });
  });
});

describe("cards that must not be replaced", () => {
  it.each([
    ["edited", (css: string) => `.mine {}\n${css}`],
    ["newer", (css: string) => css.replace(/w2d:\d+/u, "w2d:999")],
  ])("leaves %s ones as they are", async (state, edit) => {
    const look = playground.look();
    look.css = edit(look.css);
    const before = structuredClone(look);

    expect(await configure(minimal)).toMatchObject(outcome(state));
    expect(playground.look()).toEqual(before);
  });

  it("changes nothing in Anki without a backup", async () => {
    await writeFile(playground.environment.cardBackupsFolder, "");
    const before = structuredClone(playground.look());

    expect(await configure(minimal)).toMatchObject({ error: { code: "card_backup_failed" } });
    expect(playground.look()).toEqual(before);
  });
});
