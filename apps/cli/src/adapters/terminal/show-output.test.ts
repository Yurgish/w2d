import { log } from "@clack/prompts";
import { afterEach, expect, it, vi } from "vitest";
import { showOutput } from "./show-output.ts";

vi.mock("@clack/prompts", () => ({ log: { success: vi.fn(), error: vi.fn() } }));

const { exitCode } = process;
afterEach(() => {
  process.exitCode = exitCode;
});

it("prints every message and fails if one of the notes failed", () => {
  showOutput({
    messages: [
      { kind: "error", text: "closed" },
      { kind: "success", text: "Added" },
    ],
    failed: true,
  });
  expect(log.error).toHaveBeenCalledWith("closed", { output: process.stderr });
  expect(log.success).toHaveBeenCalledWith("Added");
  expect(process.exitCode).toBe(1);
});

it("keeps the exit code when everything is fine", () => {
  const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
  showOutput({ messages: [{ kind: "plain", text: "bow" }], failed: false });
  expect(write).toHaveBeenCalledWith("bow\n");
  expect(process.exitCode).toBe(exitCode);
  write.mockRestore();
});

it("prints a plain path when the output goes to another program", () => {
  const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
  const { isTTY } = process.stdout;
  process.stdout.isTTY = false;
  vi.stubEnv("TERM_PROGRAM", "vscode");
  showOutput({ messages: [{ kind: "path", text: "/w2d/config.json" }], failed: false });
  expect(write).toHaveBeenCalledWith("/w2d/config.json\n");
  write.mockRestore();
  process.stdout.isTTY = isTTY;
  vi.unstubAllEnvs();
});
