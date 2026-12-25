import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { FormattedList } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { PreparedAdd } from "#commands/add/add-word.types.ts";
import type { CommandDeps } from "#commands/commands.types.ts";
import type { ListReport } from "#shared/list-report.types.ts";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { formatCommand } from "./format.command.ts";

const formatted: FormattedList = {
  words: [{ text: "apple" }, { text: "give up", context: "I never give up." }],
  invented: [],
};
const report: ListReport = {
  words: [],
  stopped: undefined,
  earlier: undefined,
  fileError: undefined,
};

let folder: string;
let source: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
  source = join(folder, "notes.txt");
});
afterEach(() => rm(folder, { recursive: true }));

function setup(...answers: (string | boolean)[]) {
  const formatList = vi.fn<PreparedAdd["formatList"]>(async () => ok(formatted));
  const addList = vi.fn<PreparedAdd["addList"]>(async () => report);
  const prepareAdd = vi.fn<CommandDeps["prepareAdd"]>(async () =>
    ok({
      add: vi.fn(),
      addList,
      formatList,
      findLeftWords: vi.fn(),
      isLogged: true,
      suggestsVoice: false,
      hasOldCards: async () => false,
    }),
  );
  const show = vi.fn<CommandDeps["show"]>();
  const stub = stubTerminal(...answers);
  const deps = {
    prepareAdd,
    readText: vi.fn<CommandDeps["readText"]>(async () => ok("apple, give up: I never give up.")),
    show,
    terminal: stub.terminal,
  };
  const run = (file = source) => formatCommand(deps).parseAsync([file], { from: "user" });
  return { ...stub, deps, formatList, addList, show, run };
}

it("prints the list in our format when nobody can answer", async () => {
  const { deps, run, show } = setup();
  deps.terminal = { ...deps.terminal, interactive: false };
  await run("-");
  expect(show).toHaveBeenCalledWith({
    messages: [{ kind: "plain", text: "apple\ngive up | I never give up." }],
    failed: false,
  });
});

it("adds the words after showing them", async () => {
  const { run, addList, notes } = setup("add");
  await run();
  expect(notes[0]).toContain("The AI found 2 words:");
  expect(addList).toHaveBeenCalledWith(formatted.words);
});

it("saves the words next to the list and asks before it replaces a file", async () => {
  const saved = join(folder, "notes.w2d.txt");
  await writeFile(saved, "old");
  const { run, show, addList } = setup("save", true);
  await run();

  expect(await readFile(saved, "utf8")).toBe("apple\ngive up | I never give up.\n");
  expect(addList).not.toHaveBeenCalled();
  expect(show).toHaveBeenCalledWith(
    expect.objectContaining({
      messages: expect.arrayContaining([
        { kind: "info", text: `Fix it if you want, then: w2d add --file ${saved}` },
      ]),
    }),
  );
});

it("warns about words that the list does not have", async () => {
  const { run, formatList, warnings } = setup("nothing");
  formatList.mockResolvedValue(ok({ words: [{ text: "apple" }], invented: ["banana"] }));
  await run();
  expect(warnings).toEqual([expect.stringContaining("banana")]);
});

it("says why the AI could not divide the list", async () => {
  const { run, formatList, show } = setup();
  formatList.mockResolvedValue(err({ code: "wrong_answer", detail: "words: required" }));
  await run();
  expect(show).toHaveBeenCalledWith(expect.objectContaining({ failed: true }));
});
