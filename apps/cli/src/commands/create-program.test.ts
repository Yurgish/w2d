import { expect, it, vi } from "vitest";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { createProgram } from "./create-program.ts";

it("describes every environment variable and the commands in the help", () => {
  const help = vi.spyOn(process.stdout, "write").mockReturnValue(true);
  createProgram({
    configPath: "config.json",
    configureAudio: vi.fn(),
    configureCards: vi.fn(),
    configureDeck: vi.fn(),
    configureModel: vi.fn(),
    configurePiper: vi.fn(),
    logPath: "log.jsonl",
    openFile: vi.fn(),
    prepareAdd: vi.fn(),
    readText: vi.fn(),
    setup: vi.fn(),
    show: vi.fn(),
    terminal: stubTerminal().terminal,
  }).outputHelp();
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
