import { multiselect } from "@clack/prompts";
import { expect, it, vi } from "vitest";
import { createTerminal } from "./create-terminal.ts";

vi.mock("@clack/prompts", () => ({ multiselect: vi.fn(async () => []) }));

it("lets the user choose nothing only where it is allowed", async () => {
  const terminal = createTerminal(true);
  await terminal.selectMany("Which sources?", [], []);
  await terminal.selectMany("What else?", [], [], { allowEmpty: true });

  expect(vi.mocked(multiselect).mock.calls).toMatchObject([
    [{ required: true }],
    [{ required: false }],
  ]);
});
