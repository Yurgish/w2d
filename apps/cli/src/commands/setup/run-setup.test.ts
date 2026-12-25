import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { SecretError } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "#adapters/config-file/load-config.ts";
import { stubPiper, stubVoice } from "#testing/stub-piper.ts";
import { stubSecrets } from "#testing/stub-secrets.ts";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { runSetup } from "./run-setup.ts";
import type { SetupDeps } from "./setup.types.ts";

const GEMINI_KEY = "llm:https://generativelanguage.googleapis.com/v1beta/openai";
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const profile = { nativeLang: "uk", learningLang: "en" };
const rejected = err({ code: "unauthorized" as const, message: "API key not valid" });
/** Reversed cards, no contact for Wikimedia, no generated voice, then a new deck with the suggested name. */
const ANKI_ANSWERS = ["yes", "", "no", "new", ""];

let folder: string;
let path: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
  path = join(folder, "w2d", "config.json");
});
afterEach(() => rm(folder, { recursive: true }));

interface Scene {
  readonly answers: (string | boolean)[];
  readonly saved?: Record<string, string>;
  readonly env?: Record<string, string>;
  readonly keychainError?: SecretError;
}

function setup({ answers, saved, env = {}, keychainError }: Scene) {
  const stub = stubTerminal(...answers);
  const { store, secrets } = stubSecrets(saved, keychainError);
  const listModels = vi.fn<SetupDeps["listModels"]>(async () => ok([DEFAULT_MODEL, "gemini-pro"]));
  const findAnkiProblem = vi.fn<SetupDeps["findAnkiProblem"]>(async () => undefined);
  const listDecks = vi.fn<SetupDeps["listDecks"]>(async () => ["Default"]);
  const piper = stubPiper(stub.terminal, [
    stubVoice("en_US-joe-medium"),
    stubVoice("en_GB-alba-medium"),
  ]);
  const deps: SetupDeps = {
    terminal: stub.terminal,
    secrets: store,
    env,
    listModels,
    findAnkiProblem,
    listDecks,
    openPage: vi.fn(),
    piper,
  };
  return { ...stub, secrets, listModels, findAnkiProblem, listDecks, piper, deps };
}

const readSettings = () => readFile(path, "utf8");

describe("runSetup", () => {
  it("saves the answers in the file and the key only in the keychain", async () => {
    const { deps, secrets } = setup({
      answers: ["uk", "en", "gemini", " my-key ", DEFAULT_MODEL, ...ANKI_ANSWERS],
    });
    const result = await runSetup(path, undefined, deps);

    expect(result.ok).toBe(true);
    expect(secrets.get(GEMINI_KEY)).toBe("my-key");
    expect(JSON.parse(await readSettings())).toEqual({
      profile,
      llm: { provider: "gemini" },
      note: { addReverse: true },
      anki: { deck: "w2d::English" },
    });
  });

  it("asks for the key again when the provider rejects it", async () => {
    const { deps, secrets, listModels, warnings } = setup({
      answers: ["uk", "en", "gemini", "wrong", "right", "gemini-pro", ...ANKI_ANSWERS],
    });
    listModels.mockResolvedValueOnce(rejected);
    await runSetup(path, undefined, deps);

    expect(warnings).toHaveLength(1);
    expect(secrets.get(GEMINI_KEY)).toBe("right");
    expect(JSON.parse(await readSettings())).toMatchObject({ llm: { model: "gemini-pro" } });
  });

  it("saves a key it could not check", async () => {
    const { deps, secrets, listModels, warnings } = setup({
      answers: ["uk", "en", "gemini", "my-key", DEFAULT_MODEL, ...ANKI_ANSWERS],
    });
    listModels.mockResolvedValue(err({ code: "unavailable", message: "offline" }));

    expect((await runSetup(path, undefined, deps)).ok).toBe(true);
    expect(warnings[0]).toContain("offline");
    expect(secrets.get(GEMINI_KEY)).toBe("my-key");
  });

  it("uses a key from the environment without asking or saving it", async () => {
    const { deps, secrets, listModels } = setup({
      answers: ["uk", "en", "gemini", DEFAULT_MODEL, ...ANKI_ANSWERS],
      env: { W2D_GEMINI_API_KEY: "env-key" },
    });

    expect((await runSetup(path, undefined, deps)).ok).toBe(true);
    expect(listModels).toHaveBeenCalledWith(expect.any(String), { apiKey: "env-key" });
    expect(secrets.size).toBe(0);
  });

  it("stops when the provider rejects the key from the environment", async () => {
    const { deps, listModels } = setup({
      answers: ["uk", "en", "gemini"],
      env: { W2D_GEMINI_API_KEY: "env-key" },
    });
    listModels.mockResolvedValue(rejected);
    expect(await runSetup(path, undefined, deps)).toMatchObject({
      error: { code: "environment_key_rejected", provider: "gemini" },
    });
  });

  it("asks for a new key when the provider rejects the saved one", async () => {
    const { deps, secrets, listModels } = setup({
      answers: ["uk", "en", "gemini", "keep", "new-key", DEFAULT_MODEL, ...ANKI_ANSWERS],
      saved: { [GEMINI_KEY]: "old-key" },
    });
    listModels.mockResolvedValueOnce(rejected);
    expect((await runSetup(path, undefined, deps)).ok).toBe(true);
    expect(secrets.get(GEMINI_KEY)).toBe("new-key");
  });

  it("asks for the name of the deck when Anki is closed", async () => {
    const { deps, findAnkiProblem, listDecks } = setup({
      answers: ["uk", "en", "gemini", "my-key", DEFAULT_MODEL, "yes", "", "no", "skip", "Words"],
    });
    findAnkiProblem.mockResolvedValue({ code: "anki_not_installed", detail: "Closed" });

    expect((await runSetup(path, undefined, deps)).ok).toBe(true);
    expect(listDecks).not.toHaveBeenCalled();
    expect(JSON.parse(await readSettings())).toMatchObject({ profile, anki: { deck: "Words" } });
  });

  it("keeps the other answers when the deck is not chosen", async () => {
    const { deps } = setup({
      answers: ["uk", "en", "gemini", "my-key", DEFAULT_MODEL, "no", "", "no"],
    });

    expect((await runSetup(path, undefined, deps)).ok).toBe(true);
    expect(JSON.parse(await readSettings())).toEqual({
      profile,
      llm: { provider: "gemini" },
      note: { addReverse: false },
    });
  });

  it("keeps the saved key and the settings it does not ask about", async () => {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(
      path,
      JSON.stringify({ profile, llm: { model: "gemini-pro" }, log: { limit: 10 } }),
    );
    const current = await loadConfig(path);
    const { deps, secrets } = setup({
      answers: ["uk", "de", "gemini", "keep", DEFAULT_MODEL, "no", "", "no", "existing", "Default"],
      saved: { [GEMINI_KEY]: "saved" },
    });
    await runSetup(path, current.ok ? current.value : undefined, deps);

    expect(secrets.get(GEMINI_KEY)).toBe("saved");
    expect(JSON.parse(await readSettings())).toEqual({
      profile: { nativeLang: "uk", learningLang: "de" },
      llm: { provider: "gemini" },
      log: { limit: 10 },
      note: { addReverse: false },
      anki: { deck: "Default" },
    });
  });

  it("saves the contact for Wikimedia and removes it when asked", async () => {
    const answers = ["uk", "en", "gemini", "my-key", DEFAULT_MODEL, "yes"];
    const first = setup({ answers: [...answers, " me@example.org ", "no", "new", ""] });
    await runSetup(path, undefined, first.deps);

    expect(JSON.parse(await readSettings())).toMatchObject({
      pronunciation: { wikimedia: { contact: "me@example.org" } },
    });

    const current = await loadConfig(path);
    const second = setup({ answers: [...answers, "-", "no", "new", ""] });
    await runSetup(path, current.ok ? current.value : undefined, second.deps);

    expect(JSON.parse(await readSettings())).not.toHaveProperty("pronunciation");
  });

  it("saves the voice that the user heard and kept", async () => {
    const answers = ["uk", "en-GB", "gemini", "my-key", DEFAULT_MODEL, "yes", ""];
    const { deps, piper, questions } = setup({
      answers: [...answers, "yes", "en_GB-alba-medium", "use", "keep", "new", ""],
    });
    await runSetup(path, undefined, deps);

    expect(JSON.parse(await readSettings())).toMatchObject({
      pronunciation: {
        sources: ["wikimedia", "piper"],
        piper: { voices: { "en-GB": "en_GB-alba-medium" } },
      },
    });
    expect(questions).toContain('The voice said "English". Did you hear it?');
    expect(piper.play).toHaveBeenCalledWith("/tmp/en_GB-alba-medium.wav");
  });

  it("keeps the other answers when the voice cannot be downloaded", async () => {
    const answers = ["uk", "en", "gemini", "my-key", DEFAULT_MODEL, "yes", ""];
    const { deps, piper, warnings } = setup({
      answers: [...answers, "yes", "en_US-joe-medium", "use", "new", ""],
    });
    piper.install.mockResolvedValue(err("offline"));
    const result = await runSetup(path, undefined, deps);

    expect(result.ok).toBe(true);
    expect(warnings).toEqual(["The generated voice does not work: offline"]);
    expect(JSON.parse(await readSettings())).not.toHaveProperty("pronunciation");
  });

  it("offers the installed models of a local provider", async () => {
    const { deps, listModels } = setup({
      answers: ["uk", "en", "ollama", "qwen3:8b", ...ANKI_ANSWERS],
    });
    listModels.mockResolvedValue(ok(["gemma3:latest", "qwen3:8b"]));
    await runSetup(path, undefined, deps);

    expect(deps.terminal.select).toHaveBeenCalledWith(
      "Which model?",
      [
        expect.objectContaining({ value: "gemma3:latest" }),
        expect.objectContaining({ value: "qwen3:8b" }),
        expect.objectContaining({ label: "Other model" }),
      ],
      "gemma3:latest",
    );
    expect(JSON.parse(await readSettings())).toMatchObject({
      llm: { provider: "ollama", model: "qwen3:8b" },
    });
  });

  it.each([
    ["the user stops answering", { answers: ["uk", "en", "gemini"] }, "no_terminal"],
    [
      "there is no keychain",
      {
        answers: ["uk", "en", "gemini"],
        keychainError: { code: "unavailable", message: "no D-Bus" },
      },
      "keychain_failed",
    ],
  ] satisfies [string, Scene, string][])("writes nothing when %s", async (_name, scene, code) => {
    expect(await runSetup(path, undefined, setup(scene).deps)).toMatchObject({ error: { code } });
    expect(await loadConfig(path)).toEqual({ ok: true, value: undefined });
  });
});
