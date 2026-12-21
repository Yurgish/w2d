import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Config } from "./config.schema.ts";
import { configPath, logPath } from "./config-path.ts";
import { deckName } from "./deck-name.ts";
import { loadConfig } from "./load-config.ts";
import { updateConfigFile } from "./update-config-file.ts";

const profile = { nativeLang: "uk", learningLang: "en-GB" };

let folder: string;
let path: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
  path = join(folder, "w2d", "config.json");
});
afterEach(() => rm(folder, { recursive: true }));

describe("config file", () => {
  it("keeps the settings that an update does not touch", async () => {
    await updateConfigFile(path, () => ({ profile, log: { limit: 10 } }));
    const updated = await updateConfigFile(path, (file) => ({ ...file, cards: {} }));

    expect(JSON.parse(await readFile(path, "utf8"))).toEqual({
      profile,
      log: { limit: 10 },
      cards: {},
    });
    expect(await loadConfig(path)).toEqual(updated);
  });

  it("is not written with wrong settings", async () => {
    expect(await updateConfigFile(path, () => ({}))).toMatchObject({
      error: { code: "config_invalid" },
    });
    expect(await loadConfig(path)).toEqual({ ok: true, value: undefined });
  });

  it.each([
    ["broken JSON", "{", "config_not_json"],
    ["an unknown setting", JSON.stringify({ profile, cardz: {} })],
    ["an unknown nested setting", JSON.stringify({ profile, cards: { synonym: true } })],
    ["a negative log limit", JSON.stringify({ profile, log: { limit: -1 } })],
    ["a negative log limit", JSON.stringify({ profile, log: { limit: -1 } })],
    [
      "an unknown pronunciation source",
      JSON.stringify({ profile, pronunciation: { sources: ["cambridge"] } }),
    ],
    [
      "a pronunciation source for an unknown language",
      JSON.stringify({ profile, pronunciation: { sourcesByLanguage: { english: [] } } }),
    ],
    [
      "a limit for an unknown provider",
      JSON.stringify({ profile, llm: { limits: { claude: { parallel: 2 } } } }),
    ],
    ["an unknown limit", JSON.stringify({ profile, llm: { limits: { gemini: { paralel: 2 } } } })],
    ["an unknown language", JSON.stringify({ profile: { ...profile, nativeLang: "english" } })],
    ["the same language twice", JSON.stringify({ profile: { ...profile, nativeLang: "en" } })],
  ])("reports %s", async (_name, text, code = "config_invalid") => {
    const file = join(folder, "config.json");
    await writeFile(file, text);
    expect(await loadConfig(file)).toMatchObject({ error: { code, path: file } });
  });
});

describe("configPath", () => {
  it("uses the standard folder of the system", () => {
    expect(configPath({ APPDATA: folder }, "win32")).toBe(path);
    expect(logPath({ APPDATA: folder }, "win32")).toBe(join(folder, "w2d", "log.jsonl"));
    expect(configPath({ XDG_CONFIG_HOME: folder }, "linux")).toBe(path);
  });
});

describe("deckName", () => {
  it("comes from the language pair unless it is set", () => {
    expect(deckName(Config.parse({ profile }), {})).toBe("words2deck::en-uk");
    const named = Config.parse({ profile, anki: { deck: "English" } });
    expect(deckName(named, {})).toBe("English");
    expect(deckName(named, { W2D_ANKI_DECK: "w2d-test" })).toBe("w2d-test");
  });
});
