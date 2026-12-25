import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkNoteType, openDeck } from "@w2d/deck-anki-connect";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Config } from "#adapters/config-file/config.schema.ts";
import { startFakeAnki } from "#dev/list-check/fake-anki.ts";
import { SANDBOX_ENV } from "#dev/sandbox.ts";
import { loadDeckSettings } from "./load-deck-settings.ts";

const config = Config.parse({ profile: { nativeLang: "uk", learningLang: "de" } });

let folder: string;
let cardStylesPath: string;
const environment = (env = {}) => ({ cardStylesPath, env });
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
  cardStylesPath = join(folder, "cards.css");
});
afterEach(() => rm(folder, { recursive: true }));

describe("loadDeckSettings", () => {
  it("adds the styles of the user to the cards", async () => {
    const plain = await loadDeckSettings(config, environment());
    await writeFile(cardStylesPath, "\uFEFF.card { color: teal; }\n");
    const styled = await loadDeckSettings(config, environment());

    expect(styled.noteType.css).toBe(`${plain.noteType.css}\n\n.card { color: teal; }`);
  });

  it("keeps the cards of development apart", async () => {
    const { noteType } = await loadDeckSettings(config, environment(SANDBOX_ENV));

    expect(noteType.name).toBe("words2deck German (dev)");
  });

  it("makes a note type that is up to date until the styles change", async () => {
    const anki = await startFakeAnki();
    const state = async () => {
      const { noteType } = await loadDeckSettings(config, environment());
      const checked = await checkNoteType({ url: anki.url }, noteType);
      return checked.ok ? checked.value.state : checked.error;
    };
    await writeFile(cardStylesPath, ".card { color: teal; }");
    await openDeck({ url: anki.url }, await loadDeckSettings(config, environment()));

    expect(await state()).toBe("current");
    await writeFile(cardStylesPath, ".card { color: olive; }");
    expect(await state()).toBe("outdated");
    anki.close();
  });
});
