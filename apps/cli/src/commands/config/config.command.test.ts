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
  ok({ kind: "off" as const, folder: "piper" }),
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
  configCommand({ configPath, configurePiper, openFile, show }).parseAsync(args, { from: "user" });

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
