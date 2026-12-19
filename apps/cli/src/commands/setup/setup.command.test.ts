import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { err, ok } from "@w2d/core";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Config } from "#adapters/config-file/config.schema.ts";
import type { CommandDeps } from "#commands/commands.types.ts";
import { setupCommand } from "./setup.command.ts";

const profile = { nativeLang: "uk", learningLang: "en" };
const config = Config.parse({ profile });
const setup = vi.fn<CommandDeps["setup"]>();
const show = vi.fn<CommandDeps["show"]>();

let folder: string;
let configPath: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
  configPath = join(folder, "config.json");
  setup.mockReset().mockResolvedValue(ok(config));
  show.mockReset();
});
afterEach(() => rm(folder, { recursive: true }));

const run = () => setupCommand({ configPath, setup, show }).parseAsync([], { from: "user" });

it("suggests the current settings and says where the new ones are", async () => {
  await writeFile(configPath, JSON.stringify({ profile }));
  await run();
  expect(setup).toHaveBeenCalledWith(config);
  expect(show).toHaveBeenCalledWith({
    messages: [{ kind: "info", text: `Settings saved in ${configPath}` }],
    failed: false,
  });
});

it("fails when the setup is not finished", async () => {
  setup.mockResolvedValue(err({ code: "cancelled", message: "Cancelled" }));
  await run();
  expect(show).toHaveBeenCalledWith({
    messages: [{ kind: "error", text: "Cancelled" }],
    failed: true,
  });
});

it("asks nothing when the settings are broken", async () => {
  await writeFile(configPath, "{");
  await run();
  expect(setup).not.toHaveBeenCalled();
  expect(show).toHaveBeenCalledWith(expect.objectContaining({ failed: true }));
});
