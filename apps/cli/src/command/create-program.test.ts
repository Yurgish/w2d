import { ok } from "@w2d/core";
import { beforeEach, expect, it, vi } from "vitest";
import type { AddInput } from "../add/add-word.types.ts";
import { Config } from "../config/config.schema.ts";
import { createProgram } from "./create-program.ts";
import { prepareAdd } from "./prepare-add.ts";

vi.mock("./prepare-add.ts", () => ({ prepareAdd: vi.fn() }));
vi.mock("../report/print-report.ts", () => ({ printResult: vi.fn() }));

const config = Config.parse({ profile: { nativeLang: "uk", learningLang: "en" } });
const add = vi.fn<AddInput>();
beforeEach(() => {
  vi.stubEnv("W2D_PROVIDER", undefined);
  vi.stubEnv("W2D_MODEL", undefined);
  add.mockReset().mockResolvedValue(ok({} as never));
  vi.mocked(prepareAdd).mockReset().mockResolvedValue(ok({ add, config }));
});

it.each([
  ["before", ["-p", "ollama", "-m", "gemma3", "add", "give", "up", "-c", "I give up"]],
  ["after", ["add", "give", "up", "-c", "I give up", "-p", "ollama", "-m", "gemma3"]],
])("reads the shared flags %s the command", async (_name, args) => {
  await createProgram().parseAsync(args, { from: "user" });
  expect(vi.mocked(prepareAdd).mock.calls[0]?.[0]).toEqual({ provider: "ollama", model: "gemma3" });
  expect(add).toHaveBeenCalledWith({ text: "give up", context: "I give up" });
});
