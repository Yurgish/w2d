import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { openDeck } from "@w2d/deck-anki-connect";
import { Config } from "#adapters/config-file/config.schema.ts";
import { loadDeckSettings } from "#composition/anki/load-deck-settings.ts";
import { readEnvironment } from "#composition/environment/read-environment.ts";
import { startFakeAnki } from "#dev/list-check/fake-anki.ts";

export const GERMAN = "words2deck German";

/** For tests: settings in a temporary folder and a fake Anki that has cards made with them. */
export async function openCardsPlayground(cards: object = {}) {
  const [anki, folder] = await Promise.all([startFakeAnki(), mkdtemp(join(tmpdir(), "w2d-"))]);
  const env = { XDG_CONFIG_HOME: folder, ANKI_BASE: folder };
  const environment = readEnvironment({ env, platform: "linux" });
  const { configPath } = environment;

  const saveConfig = (saved: object) =>
    writeFile(
      configPath,
      JSON.stringify({
        profile: { nativeLang: "uk", learningLang: "de" },
        anki: { url: anki.url },
        cards: saved,
      }),
    );
  const readConfig = async () => Config.parse(JSON.parse(await readFile(configPath, "utf8")));
  await mkdir(dirname(configPath), { recursive: true });
  await saveConfig(cards);
  const config = await readConfig();
  await openDeck(config.anki, await loadDeckSettings(config, environment));

  return {
    anki,
    environment,
    saveConfig,
    readConfig,
    /** The look of the German cards in Anki; change it to edit them. */
    look() {
      const model = anki.models.get(GERMAN);
      if (!model) {
        throw new Error("There are no German cards");
      }
      return model;
    },
    async close() {
      anki.close();
      await rm(folder, { recursive: true });
    },
  };
}
