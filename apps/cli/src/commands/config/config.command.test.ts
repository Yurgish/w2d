import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ok } from "@w2d/core";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { CommandDeps } from "#commands/commands.types.ts";
import { configCommand } from "./config.command.ts";

const openFile = vi.fn<CommandDeps["openFile"]>();
const show = vi.fn<CommandDeps["show"]>();
const configurePiper = vi.fn<CommandDeps["configurePiper"]>(async () =>
  ok({ kind: "piper_off" as const, folder: "piper" }),
);
const configureModel = vi.fn<CommandDeps["configureModel"]>(async () =>
  ok({ kind: "model" as const, provider: "gemini" as const, model: "gemini-2.5-pro" }),
);
const configureDeck = vi.fn<CommandDeps["configureDeck"]>(async () =>
  ok({ kind: "deck" as const, deck: "w2d::German" }),
);
const configureCards = vi.fn<CommandDeps["configureCards"]>(async () =>
  ok({
    kind: "cards" as const,
    noteType: "words2deck German",
    result: { state: "edited" as const },
  }),
);
const configureAudio = vi.fn<CommandDeps["configureAudio"]>(async () =>
  ok({ kind: "audio" as const, sources: [] }),
);

let folder: string;
let configPath: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
  configPath = join(folder, "config.json");
  openFile.mockReset();
  show.mockReset();
});
afterEach(() => rm(folder, { recursive: true }));

const run = (...args: string[]) =>
  configCommand({
    configPath,
    configureAudio,
    configureCards,
    configureDeck,
    configureModel,
    configurePiper,
    openFile,
    show,
  }).parseAsync(args, { from: "user" });

it("shows the path of good settings and opens them only when asked", async () => {
  await writeFile(
    configPath,
    JSON.stringify({ profile: { nativeLang: "uk", learningLang: "en" } }),
  );
  await run();
  expect(openFile).not.toHaveBeenCalled();
  expect(show).toHaveBeenCalledWith({
    messages: [{ kind: "path", text: configPath }],
    failed: false,
  });

  await run("--open");
  expect(openFile).toHaveBeenCalledWith(configPath);
});

it("opens broken settings and says what is wrong", async () => {
  await writeFile(configPath, "{");
  await run("--open");
  expect(openFile).toHaveBeenCalledWith(configPath);
  expect(show).toHaveBeenCalledWith({
    messages: [{ kind: "path", text: configPath }, expect.objectContaining({ kind: "error" })],
    failed: true,
  });
});

it("sends to setup when there are no settings", async () => {
  await run("--open");
  expect(openFile).not.toHaveBeenCalled();
  expect(show).toHaveBeenCalledWith({
    messages: [
      { kind: "path", text: configPath },
      { kind: "info", text: 'No settings yet: run "w2d setup"' },
    ],
    failed: false,
  });
});

it("passes the voice and the switches of piper on", async () => {
  await run("piper", "--off");
  await run("piper", "en_GB-alba-medium");
  await run("piper", "en_US-libritts_r-medium", "--speaker", "12");

  expect(configurePiper.mock.calls).toEqual([
    [{ voice: undefined, speaker: undefined, off: true, remove: false }],
    [{ voice: "en_GB-alba-medium", speaker: undefined, off: false, remove: false }],
    [{ voice: "en_US-libritts_r-medium", speaker: 12, off: false, remove: false }],
  ]);
  expect(show.mock.calls[0]?.[0]).toMatchObject({ failed: false });
});

it("passes the model, the deck, and the sources on", async () => {
  await run("model");
  await run("model", "gemini-2.5-pro", "--provider", "gemini");
  await run("deck", "w2d::German");
  await run("audio", "piper", "wikimedia");
  await run("audio", "--off");

  expect(configureModel.mock.calls).toEqual([
    [{ model: undefined, provider: undefined }],
    [{ model: "gemini-2.5-pro", provider: "gemini" }],
  ]);
  expect(configureDeck.mock.calls).toEqual([[{ deck: "w2d::German" }]]);
  expect(configureAudio.mock.calls).toEqual([
    [{ sources: ["piper", "wikimedia"], off: false }],
    [{ sources: [], off: true }],
  ]);
  expect(show.mock.calls.at(-1)?.[0]).toEqual({
    messages: [{ kind: "success", text: "New notes get no audio and no transcriptions" }],
    failed: false,
  });
});

it("passes the look of the cards on and fails when Anki has the old one", async () => {
  await run("cards");
  await run("cards", "minimal");
  await run("cards", "--apply");
  await run("cards", "--undo");

  expect(configureCards.mock.calls).toEqual([
    [{ kind: "ask" }],
    [{ kind: "preset", preset: "minimal" }],
    [{ kind: "apply" }],
    [{ kind: "undo" }],
  ]);
  expect(show.mock.calls.at(-1)?.[0]).toMatchObject({ failed: true });
});

it.each(["--apply", "--undo"])("does not guess between a preset and %s", async (option) => {
  configureCards.mockClear();
  await run("cards", "minimal", option);

  expect(configureCards).not.toHaveBeenCalled();
  expect(show.mock.calls[0]?.[0]).toMatchObject({ failed: true });
});
