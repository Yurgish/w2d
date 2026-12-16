import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { stubTerminal } from "../terminal/stub-terminal.ts";
import { Config } from "./config.schema.ts";
import { configPath, historyPath, logPath } from "./config-path.ts";
import { createConfig } from "./create-config.ts";
import { deckName } from "./deck-name.ts";
import { loadConfig } from "./load-config.ts";

const profile = { nativeLang: "uk", learningLang: "en-GB" };

let folder: string;
let path: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
  path = join(folder, "w2d", "config.json");
});
afterEach(() => rm(folder, { recursive: true }));

describe("config file", () => {
  it("is created from the answers and can be loaded again", async () => {
    const { terminal } = stubTerminal("uk", "other", "en-GB");
    const created = await createConfig(path, terminal);
    expect(JSON.parse(await readFile(path, "utf8"))).toEqual({ profile });
    expect(await loadConfig(path)).toEqual(created);
  });

  it("is not created without answers", async () => {
    const { terminal } = stubTerminal("uk");
    expect(await createConfig(path, terminal)).toMatchObject({ error: { code: "no_terminal" } });
    expect(await loadConfig(path)).toEqual({ ok: true, value: undefined });
  });

  it.each([
    ["broken JSON", "{"],
    ["an unknown setting", JSON.stringify({ profile, cardz: {} })],
    ["an unknown nested setting", JSON.stringify({ profile, cards: { synonym: true } })],
    ["a negative history limit", JSON.stringify({ profile, history: { limit: -1 } })],
    ["a negative log limit", JSON.stringify({ profile, log: { limit: -1 } })],
    [
      "an unknown pronunciation source",
      JSON.stringify({ profile, pronunciation: { sources: ["cambridge"] } }),
    ],
    [
      "a pronunciation source for an unknown language",
      JSON.stringify({ profile, pronunciation: { sourcesByLanguage: { english: [] } } }),
    ],
    ["an unknown language", JSON.stringify({ profile: { ...profile, nativeLang: "english" } })],
    ["the same language twice", JSON.stringify({ profile: { ...profile, nativeLang: "en" } })],
  ])("reports %s", async (_name, text) => {
    const file = join(folder, "config.json");
    await writeFile(file, text);
    const result = await loadConfig(file);
    expect(result).toMatchObject({ error: { code: "config" } });
    expect(result.ok || result.error.message).toContain(file);
  });
});

describe("configPath", () => {
  it("uses the standard folder of the system", () => {
    expect(configPath({ APPDATA: folder }, "win32")).toBe(path);
    expect(historyPath({ APPDATA: folder }, "win32")).toBe(join(folder, "w2d", "history"));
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
