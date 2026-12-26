import { readFile } from "node:fs/promises";
import type { Command } from "commander";
import { expect, it, vi } from "vitest";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { createProgram } from "./create-program.ts";

const program = () =>
  createProgram({
    configPath: "config.json",
    configureAudio: vi.fn(),
    configureCards: vi.fn(),
    configureDeck: vi.fn(),
    configureModel: vi.fn(),
    configurePiper: vi.fn(),
    logPath: "log.jsonl",
    migrate: vi.fn(),
    openFile: vi.fn(),
    prepareAdd: vi.fn(),
    readClipboard: vi.fn(),
    readImageFile: vi.fn(),
    readImageText: vi.fn(),
    readText: vi.fn(),
    setup: vi.fn(),
    show: vi.fn(),
    terminal: stubTerminal().terminal,
  });

it("describes every environment variable and the commands in the help", () => {
  const help = vi.spyOn(process.stdout, "write").mockReturnValue(true);
  program().outputHelp();
  const text = help.mock.calls.join("");
  help.mockRestore();
  for (const part of [
    "W2D_GEMINI_API_KEY",
    "W2D_MODEL",
    "--version",
    "setup",
    "config",
    "format",
    "Examples",
  ]) {
    expect(text).toContain(part);
  }
});

/** Every command with its whole name, e.g. `config cards`. */
function commandsOf(parent: Command, path = "w2d"): { name: string; command: Command }[] {
  return parent.commands.flatMap((command) => {
    const name = `${path} ${command.name()}`;
    return [{ name, command }, ...commandsOf(command, name)];
  });
}

it.each(commandsOf(program()))("has every option of $name in the docs", async (item) => {
  const docs = await readFile(new URL("../../docs/commands.md", import.meta.url), "utf8");
  const heading = new RegExp(`^\`${item.name}(?: [<[].*)?\``, "u");
  const section = docs.split(/^## /mu).find((text) => heading.test(text));

  expect(section).toBeDefined();
  for (const { long } of item.command.options) {
    expect(section).toMatch(new RegExp(`^\\| [^|]*${long}\\b`, "mu"));
  }
});
