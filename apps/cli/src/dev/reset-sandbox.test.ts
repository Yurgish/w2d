import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { resetSandbox } from "./reset-sandbox.ts";

const fetch = vi.fn<typeof globalThis.fetch>();
let root: string;
let folder: string;
beforeEach(async () => {
  fetch.mockReset().mockImplementation(async () => Response.json({ result: null, error: null }));
  root = await mkdtemp(join(tmpdir(), "w2d-"));
  folder = join(root, "w2d");
  await mkdir(folder);
  const config = {
    profile: { nativeLang: "uk", learningLang: "en" },
    anki: { url: "http://127.0.0.1:9999", deck: "My real deck" },
  };
  await writeFile(join(folder, "config.json"), JSON.stringify(config));
  await writeFile(join(folder, "history"), "bow\n");
  await writeFile(join(folder, "log.jsonl"), "{}\n");
});
afterEach(() => rm(root, { recursive: true }));

const reset = (...parts: Parameters<typeof resetSandbox>[0]) =>
  resetSandbox(parts, { APPDATA: root }, "win32", fetch);

it("deletes only the named files", async () => {
  expect(await reset("history", "log")).toMatchObject({ ok: true });
  expect(await readdir(folder)).toEqual(["config.json"]);
  expect(fetch).not.toHaveBeenCalled();
});

it("deletes the test deck, whatever deck is in the settings", async () => {
  await reset("config", "deck");
  const [url, init] = fetch.mock.calls[0] ?? [];
  expect(url).toBe("http://127.0.0.1:9999");
  expect(init?.body).toBe(
    JSON.stringify({
      action: "deleteDecks",
      version: 6,
      params: { decks: ["w2d-test"], cardsToo: true },
    }),
  );
});

it("deletes the files when Anki is closed", async () => {
  fetch.mockRejectedValue(new Error("fetch failed"));
  expect(await reset("deck", "config", "history", "log")).toEqual({
    ok: false,
    lines: ["deck: failed: fetch failed", "config: deleted", "history: deleted", "log: deleted"],
  });
  expect(await readdir(folder)).toEqual([]);
});
