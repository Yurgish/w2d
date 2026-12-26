import { err, ok } from "@w2d/core";
import { beforeEach, expect, it, vi } from "vitest";
import type { CommandDeps } from "#commands/commands.types.ts";
import type { ListReport } from "#shared/list-report.types.ts";
import { stubAddedWord } from "#testing/stub-added-word.ts";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { addCommand } from "./add.command.ts";
import type { PreparedAdd } from "./add-word.types.ts";

beforeEach(() => {
  vi.stubEnv("W2D_PROVIDER", undefined);
  vi.stubEnv("W2D_MODEL", undefined);
  vi.stubEnv("W2D_ANKI_DECK", undefined);
});

const report: ListReport = {
  words: [{ text: "ordeal", outcome: { kind: "added", notes: [stubAddedWord("ordeal")] } }],
  stopped: undefined,
  earlier: undefined,
  fileError: undefined,
};

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);

function setup(...answers: (string | boolean)[]) {
  const add = vi.fn<PreparedAdd["add"]>(async () => ok([]));
  const addList = vi.fn<PreparedAdd["addList"]>(async () => report);
  const hasOldCards = vi.fn<PreparedAdd["hasOldCards"]>(async () => false);
  const findLeftWords = vi.fn<PreparedAdd["findLeftWords"]>(async () => ok([]));
  const formatList = vi.fn<PreparedAdd["formatList"]>(async () =>
    ok({ words: [{ text: "apple" }, { text: "pear" }], invented: [] }),
  );
  const readImageFile = vi.fn<CommandDeps["readImageFile"]>(async () => ok(png));
  const readImageText = vi.fn<CommandDeps["readImageText"]>(async () =>
    ok("She set off\nat dawn."),
  );
  const prepareAdd = vi.fn<CommandDeps["prepareAdd"]>(async () =>
    ok({
      add,
      addList,
      formatList,
      findLeftWords,
      isLogged: true,
      suggestsVoice: false,
      hasOldCards,
    }),
  );
  const readText = vi.fn<CommandDeps["readText"]>(async () => ok("ordeal\n"));
  const readClipboard = vi.fn<CommandDeps["readClipboard"]>(async () =>
    ok({ kind: "text", text: "ordeal" }),
  );
  const show = vi.fn<CommandDeps["show"]>();
  const stub = stubTerminal(...answers);
  const deps = {
    prepareAdd,
    readClipboard,
    readImageFile,
    readImageText,
    readText,
    show,
    terminal: stub.terminal,
  };
  const run = (...args: string[]) =>
    addCommand(deps)
      .exitOverride()
      .configureOutput({ writeErr() {} })
      .parseAsync(args, { from: "user" });
  return {
    ...stub,
    deps,
    add,
    addList,
    formatList,
    findLeftWords,
    hasOldCards,
    prepareAdd,
    readClipboard,
    readImageFile,
    readImageText,
    readText,
    show,
    run,
  };
}

it("passes the flags of the command", async () => {
  const { run, add, prepareAdd } = setup();
  await run("give", "up", "-c", "I give up", "-p", "ollama", "-m", "gemma3");
  expect(prepareAdd).toHaveBeenCalledWith({ provider: "ollama", model: "gemma3" });
  expect(add).toHaveBeenCalledWith({ text: "give up", context: "I give up" }, undefined);
});

it("takes the deck from the flag before the environment", async () => {
  const { run, prepareAdd } = setup();
  vi.stubEnv("W2D_ANKI_DECK", "w2d-test");
  await run("give", "-d", "Phrasal verbs");
  await run("give");
  expect(prepareAdd.mock.calls).toEqual([[{ deck: "Phrasal verbs" }], [{ deck: "w2d-test" }]]);
});

it("takes a context without quotes up to the next flag", async () => {
  const { run, add, prepareAdd } = setup();
  await run("give", "up", "-c", "I", "never", "give", "up", "-p", "ollama");
  expect(prepareAdd).toHaveBeenCalledWith({ provider: "ollama" });
  expect(add).toHaveBeenCalledWith({ text: "give up", context: "I never give up" }, undefined);
});

it("takes the word after a context that ends with --", async () => {
  const { run, add } = setup();
  await run("-c", "I never give up", "--", "give", "up");
  expect(add).toHaveBeenCalledWith({ text: "give up", context: "I never give up" }, undefined);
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

it("adds a list from a file", async () => {
  const { run, add, addList, readText, formatList, show } = setup();
  await run("--file", "words.txt", "--parallel", "5");
  expect(readText).toHaveBeenCalledWith("words.txt");
  expect(formatList).not.toHaveBeenCalled();
  expect(addList).toHaveBeenCalledWith([{ text: "ordeal" }], 5);
  expect(add).not.toHaveBeenCalled();
  expect(show).toHaveBeenCalledWith({
    messages: [{ kind: "success", text: "Added 1 of 1 to English: ordeal" }],
    failed: false,
  });
});

it("divides lines with several words after the user agrees and sees them", async () => {
  const { run, readText, formatList, addList, questions } = setup("divide", "add");
  readText.mockResolvedValue(ok("apple, pear, plum\n"));
  await run("--file", "words.txt");

  expect(formatList).toHaveBeenCalledWith("apple, pear, plum\n");
  expect(questions).toEqual(["Divide them into words with the AI?", "What to do with them?"]);
  expect(addList).toHaveBeenCalledWith([{ text: "apple" }, { text: "pear" }], undefined);
});

it("adds mixed lines as they are when the user says so", async () => {
  const { run, readText, formatList, addList } = setup("as-is");
  readText.mockResolvedValue(ok("apple, pear, plum\n"));
  await run("--file", "words.txt");

  expect(formatList).not.toHaveBeenCalled();
  expect(addList).toHaveBeenCalledWith([{ text: "apple, pear, plum" }], undefined);
});

it("only warns about mixed lines when nobody can answer", async () => {
  const { run, readText, deps, warnings, addList } = setup();
  readText.mockResolvedValue(ok("apple, pear, plum\n"));
  deps.terminal = { ...deps.terminal, interactive: false };
  await run("--file", "-");

  expect(warnings).toEqual([expect.stringContaining("w2d format -")]);
  expect(addList).toHaveBeenCalledWith([{ text: "apple, pear, plum" }], undefined);
});

it("adds the words that are left", async () => {
  const { run, addList, findLeftWords, show } = setup();
  await run("--left");
  expect(addList).not.toHaveBeenCalled();
  expect(show).toHaveBeenCalledWith({
    messages: [{ kind: "info", text: "No words are left" }],
    failed: false,
  });

  findLeftWords.mockResolvedValue(ok([{ word: { text: "bow" }, since: "2026-12-18T10:00:00Z" }]));
  await run("--left");
  expect(addList).toHaveBeenCalledWith([{ text: "bow" }], undefined);
});

it("adds what was copied", async () => {
  const { run, add, notes, questions } = setup();
  await run("--clipboard");
  expect(add).toHaveBeenCalledWith({ text: "ordeal" }, undefined);
  expect(notes).toEqual(["From the clipboard:\nordeal"]);
  expect(questions).toEqual([]);
});

it("adds a copied list", async () => {
  const { run, add, addList, readClipboard } = setup("list");
  readClipboard.mockResolvedValue(
    ok({ kind: "text", text: "trial\r\nbank | We sat on the bank\r\n" }),
  );
  await run("--clipboard");
  expect(add).not.toHaveBeenCalled();
  expect(addList).toHaveBeenCalledWith(
    [{ text: "trial" }, { text: "bank", context: "We sat on the bank" }],
    undefined,
  );
});

it("takes the copied text as the sentence of the word", async () => {
  const { run, add, readClipboard } = setup();
  readClipboard.mockResolvedValue(ok({ kind: "text", text: "The Trial was long." }));
  await run("trial", "--clipboard");
  expect(add).toHaveBeenCalledWith({ text: "trial", context: "The Trial was long." }, undefined);
});

it("sends nothing when the user does not agree or nothing is copied", async () => {
  const { run, readClipboard, prepareAdd, show } = setup(false);
  readClipboard.mockResolvedValueOnce(ok({ kind: "text", text: "hunter2!hunter2" }));
  await run("--clipboard");
  readClipboard.mockResolvedValueOnce(err({ code: "clipboard_empty" }));
  await run("--clipboard");
  expect(prepareAdd).not.toHaveBeenCalled();
  expect(show).toHaveBeenCalledTimes(2);
  expect(show).toHaveBeenLastCalledWith(expect.objectContaining({ failed: true }));
});

it("adds from a picture what the user has checked", async () => {
  const { run, add, readImageFile } = setup("", "yes", "", "no");
  await run("--image", "photo.png");
  await run("dawn", "--image", "photo.png");
  expect(readImageFile).toHaveBeenCalledWith("photo.png");
  expect(add.mock.calls).toEqual([
    [{ text: "She set off at dawn." }, { data: png, extension: "png" }],
    [{ text: "dawn", context: "She set off at dawn." }, undefined],
  ]);
});

it("reads a copied picture like a file", async () => {
  const { run, add, readClipboard, readImageText } = setup("");
  readClipboard.mockResolvedValue(ok({ kind: "image", image: png }));
  await run("dawn", "--clipboard", "--no-picture");
  expect(readImageText).toHaveBeenCalledWith(png);
  expect(add).toHaveBeenCalledWith({ text: "dawn", context: "She set off at dawn." }, undefined);
});

it("does not ask about the picture when the command says it, or for a list", async () => {
  const { run, add, addList, readImageText, questions } = setup("", "list");
  await run("--image", "photo.png", "--picture");
  expect(add.mock.calls[0]?.[1]).toEqual({ data: png, extension: "png" });

  readImageText.mockResolvedValue(ok("trial\nset off"));
  await run("--image", "photo.png");
  expect(addList).toHaveBeenCalledTimes(1);
  expect(questions).toEqual([expect.stringContaining("Fix it"), "What is it?"]);
});

it("shows why a picture was not read", async () => {
  const { run, add, readImageText, show } = setup();
  readImageText.mockResolvedValue(err({ code: "image_format_unknown" }));
  await run("--image", "notes.txt");
  expect(add).not.toHaveBeenCalled();
  expect(show).toHaveBeenCalledWith(expect.objectContaining({ failed: true }));
});

it("does not start with a list that cannot be read", async () => {
  const { run, readText, prepareAdd, show } = setup();
  readText.mockResolvedValue(ok("\n"));
  await run("--file", "words.txt");
  expect(prepareAdd).not.toHaveBeenCalled();
  expect(show).toHaveBeenCalledWith(expect.objectContaining({ failed: true }));
});

it.each([
  ["nothing", []],
  ["a word and a list", ["bow", "--file", "words.txt"]],
  ["a word and the words that are left", ["bow", "--left"]],
])("refuses %s", async (_name, args) => {
  const { run, prepareAdd, show } = setup();
  await run(...args);
  expect(prepareAdd).not.toHaveBeenCalled();
  expect(show).toHaveBeenCalledWith(expect.objectContaining({ failed: true }));
});

it.each([
  ["--file", "words.txt", "--left"],
  ["--file", "words.txt", "--context", "A river bank"],
  ["--file", "words.txt", "--parallel", "0"],
  ["--clipboard", "--left", ""],
  ["--image", "a.png", "--clipboard"],
  ["--image", "a.png", "--left"],
  ["--clipboard", "--file", "words.txt"],
  ["--clipboard", "--context", "A river bank"],
])("refuses the flags %s %s %s", async (...args) => {
  await expect(setup().run(...args)).rejects.toThrow();
});

it("ends with a hint when the cards in Anki have an old look", async () => {
  const { run, add, hasOldCards, show } = setup();
  const hint = { kind: "info", text: expect.stringContaining("w2d config cards --apply") };
  hasOldCards.mockResolvedValue(true);
  add.mockResolvedValue(ok([ok(stubAddedWord("ordeal"))]));
  await run("ordeal");
  expect(show.mock.calls[0]?.[0].messages.at(-1)).toEqual(hint);

  hasOldCards.mockResolvedValue(false);
  await run("ordeal");
  expect(show.mock.calls[1]?.[0].messages).not.toContainEqual(hint);
});

it("does not ask Anki about the cards after a failure", async () => {
  const { run, add, hasOldCards } = setup();
  add.mockResolvedValue(err({ code: "empty_input" }));
  await run("ordeal");

  expect(hasOldCards).not.toHaveBeenCalled();
});
