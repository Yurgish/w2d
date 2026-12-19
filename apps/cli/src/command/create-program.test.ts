import { err, ok } from "@w2d/core";
import { beforeEach, expect, it, vi } from "vitest";
import type { AddInput } from "#add/add-word.types.ts";
import { createAdd } from "#composition/create-add.ts";
import type { Environment } from "#composition/environment.types.ts";
import { Config } from "#config/config.schema.ts";
import { findAttempts } from "#log/find-attempts.ts";
import { printFailure } from "#report/print-report.ts";
import { createProgram } from "./create-program.ts";
import { startSetup } from "./start-setup.ts";

vi.mock("#composition/create-add.ts", () => ({ createAdd: vi.fn() }));
vi.mock("./start-setup.ts", () => ({ startSetup: vi.fn() }));
vi.mock("#log/find-attempts.ts", () => ({ findAttempts: vi.fn() }));
vi.mock("#report/print-report.ts", () => ({
  printAttempts: vi.fn(),
  printFailure: vi.fn(),
  printResult: vi.fn(),
}));

const environment: Environment = {
  env: {},
  platform: "linux",
  home: "/home/ann",
  configPath: "config.json",
  logPath: "log.jsonl",
};
const config = Config.parse({ profile: { nativeLang: "uk", learningLang: "en" } });
const add = vi.fn<AddInput>();
beforeEach(() => {
  vi.stubEnv("W2D_PROVIDER", undefined);
  vi.stubEnv("W2D_MODEL", undefined);
  add.mockReset().mockResolvedValue(ok([]));
  vi.mocked(createAdd).mockReset().mockResolvedValue(ok({ add, config }));
});

it("passes the flags of the command", async () => {
  const args = ["add", "give", "up", "-c", "I give up", "-p", "ollama", "-m", "gemma3"];
  await createProgram(environment).parseAsync(args, { from: "user" });
  expect(vi.mocked(createAdd).mock.calls[0]?.[0]).toEqual({ provider: "ollama", model: "gemma3" });
  expect(add).toHaveBeenCalledWith({ text: "give up", context: "I give up" });
});

it("takes a context without quotes up to the next flag", async () => {
  const args = ["add", "give", "up", "-c", "I", "never", "give", "up", "-p", "ollama"];
  await createProgram(environment).parseAsync(args, { from: "user" });
  expect(vi.mocked(createAdd).mock.calls[0]?.[0]).toEqual({ provider: "ollama" });
  expect(add).toHaveBeenCalledWith({ text: "give up", context: "I never give up" });
});

it("takes the word after a context that ends with --", async () => {
  const args = ["add", "-c", "I never give up", "--", "give", "up"];
  await createProgram(environment).parseAsync(args, { from: "user" });
  expect(add).toHaveBeenCalledWith({ text: "give up", context: "I never give up" });
});

it("explains an attempt without reading the settings", async () => {
  vi.mocked(findAttempts).mockResolvedValue(ok([]));
  await createProgram(environment).parseAsync(["why", "give", "up"], { from: "user" });
  await createProgram(environment).parseAsync(["why"], { from: "user" });
  expect(vi.mocked(findAttempts).mock.calls.map(([, word]) => word)).toEqual([
    "give up",
    undefined,
  ]);
  expect(createAdd).not.toHaveBeenCalled();
});

it("exits with an error if one of the cards was not added", async () => {
  const exitCode = process.exitCode;
  add.mockResolvedValue(ok([ok({} as never), err({} as never)]));
  await createProgram(environment).parseAsync(["add", "bow"], { from: "user" });
  expect(process.exitCode).toBe(1);
  process.exitCode = exitCode;
});

it("does not look for the word when the settings are wrong", async () => {
  const exitCode = process.exitCode;
  vi.mocked(createAdd).mockResolvedValue(err({ code: "config", message: "Wrong settings" }));
  await createProgram(environment).parseAsync(["add", "bow"], { from: "user" });
  expect(add).not.toHaveBeenCalled();
  expect(printFailure).toHaveBeenCalledWith("Wrong settings");
  expect(process.exitCode).toBe(1);
  process.exitCode = exitCode;
});

it("fails when the setup is not finished", async () => {
  vi.mocked(startSetup).mockResolvedValue(err({ code: "cancelled", message: "Cancelled" }));
  await createProgram(environment).parseAsync(["setup"], { from: "user" });
  expect(printFailure).toHaveBeenCalledWith("Cancelled");
  expect(process.exitCode).toBe(1);
  process.exitCode = undefined;
});

it("describes every environment variable and the commands in the help", () => {
  const help = vi.spyOn(process.stdout, "write").mockReturnValue(true);
  createProgram(environment).outputHelp();
  const text = help.mock.calls.join("");
  help.mockRestore();
  for (const part of ["W2D_GEMINI_API_KEY", "W2D_MODEL", "--version", "setup", "Examples"]) {
    expect(text).toContain(part);
  }
});
