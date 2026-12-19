import { err, ok } from "@w2d/core";
import { beforeEach, expect, it, vi } from "vitest";
import type { CommandDeps } from "#commands/commands.types.ts";
import { addCommand } from "./add.command.ts";
import type { PreparedAdd } from "./add-word.types.ts";

beforeEach(() => {
  vi.stubEnv("W2D_PROVIDER", undefined);
  vi.stubEnv("W2D_MODEL", undefined);
});

function setup() {
  const add = vi.fn<PreparedAdd["add"]>(async () => ok([]));
  const prepareAdd = vi.fn<CommandDeps["prepareAdd"]>(async () => ok({ add, isLogged: true }));
  const show = vi.fn<CommandDeps["show"]>();
  const run = (...args: string[]) =>
    addCommand({ prepareAdd, show }).parseAsync(args, { from: "user" });
  return { add, prepareAdd, show, run };
}

it("passes the flags of the command", async () => {
  const { run, add, prepareAdd } = setup();
  await run("give", "up", "-c", "I give up", "-p", "ollama", "-m", "gemma3");
  expect(prepareAdd).toHaveBeenCalledWith({ provider: "ollama", model: "gemma3" });
  expect(add).toHaveBeenCalledWith({ text: "give up", context: "I give up" });
});

it("takes a context without quotes up to the next flag", async () => {
  const { run, add, prepareAdd } = setup();
  await run("give", "up", "-c", "I", "never", "give", "up", "-p", "ollama");
  expect(prepareAdd).toHaveBeenCalledWith({ provider: "ollama" });
  expect(add).toHaveBeenCalledWith({ text: "give up", context: "I never give up" });
});

it("takes the word after a context that ends with --", async () => {
  const { run, add } = setup();
  await run("-c", "I never give up", "--", "give", "up");
  expect(add).toHaveBeenCalledWith({ text: "give up", context: "I never give up" });
});

it("shows why the word was not added", async () => {
  const { run, add, show } = setup();
  add.mockResolvedValue(err({ code: "cancelled", detail: "Cancelled" }));
  await run("bow");
  expect(show).toHaveBeenCalledWith({
    messages: [{ kind: "error", text: "Cancelled" }],
    failed: true,
  });
});

it("does not look for the word when the settings are wrong", async () => {
  const { run, add, prepareAdd, show } = setup();
  prepareAdd.mockResolvedValue(
    err({ code: "config_invalid", path: "config.json", detail: "details" }),
  );
  await run("bow");
  expect(add).not.toHaveBeenCalled();
  expect(show).toHaveBeenCalledWith({
    messages: [{ kind: "error", text: "Wrong settings in config.json\ndetails" }],
    failed: true,
  });
});
