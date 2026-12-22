import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { CommandDeps } from "#commands/commands.types.ts";
import { configCommand } from "./config.command.ts";

const openFile = vi.fn<CommandDeps["openFile"]>();
const show = vi.fn<CommandDeps["show"]>();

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
  configCommand({ configPath, openFile, show }).parseAsync(args, { from: "user" });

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
