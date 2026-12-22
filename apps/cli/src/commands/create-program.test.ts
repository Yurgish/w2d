import { expect, it, vi } from "vitest";
import { createProgram } from "./create-program.ts";

it("describes every environment variable and the commands in the help", () => {
  const help = vi.spyOn(process.stdout, "write").mockReturnValue(true);
  createProgram({
    configPath: "config.json",
    logPath: "log.jsonl",
    openFile: vi.fn(),
    prepareAdd: vi.fn(),
    readList: vi.fn(),
    setup: vi.fn(),
    show: vi.fn(),
  }).outputHelp();
  const text = help.mock.calls.join("");
  help.mockRestore();
  for (const part of [
    "W2D_GEMINI_API_KEY",
    "W2D_MODEL",
    "--version",
    "setup",
    "config",
    "Examples",
  ]) {
    expect(text).toContain(part);
  }
});
