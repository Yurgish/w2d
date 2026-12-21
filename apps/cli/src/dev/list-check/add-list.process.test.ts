import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openPlayground } from "./open-playground.ts";

const TIMEOUT_MS = 60_000;
const wordsOf = (start: string, count: number) =>
  Array.from({ length: count }, (_, index) => `${start}${index}`);

let playground: Awaited<ReturnType<typeof openPlayground>>;
beforeEach(async () => {
  playground = await openPlayground();
});
afterEach(() => playground.close());

describe("w2d add --file", { timeout: TIMEOUT_MS }, () => {
  it("sorts a hundred words of every kind through a limit of the AI", async () => {
    const { ai, anki, runList, run } = playground;
    await runList("word0\nword1");
    ai.state.trouble = (request) => (request > 30 && request < 40 ? "minute_limit" : undefined);
    const lines = [
      ...wordsOf("word", 90),
      ...wordsOf("unknown", 6).map((word) => `${word} | Речення з «лапками»`),
      ...wordsOf("typo", 4),
      "word5",
    ];

    const { code, output } = await runList(`\uFEFF${lines.join("\r\n\r\n")}\r\n`);

    expect(output).toContain("Added 88 of 100");
    expect(output).toContain("Already in the deck (2): word0, word1");
    expect(output).toContain("Not found (6)");
    expect(output).toContain("Left (4): typo0, typo1, typo2, typo3");
    expect(output).toContain("No answer to the question");
    expect(code).toBe(1);
    expect(anki.words().toSorted()).toEqual(wordsOf("word", 90).toSorted());
    expect(ai.state.mostActive).toBeLessThanOrEqual(3);

    // Nobody can answer about the typos without a terminal, so they stay.
    expect((await run("add", "--left")).output).toContain("Left (4)");
  });

  it("stops at a daily limit and goes on with --left", async () => {
    const { ai, anki, runList, run, hasLeftWords } = playground;
    ai.state.trouble = (request) => (request > 20 ? "daily_limit" : undefined);

    const stopped = await runList(wordsOf("word", 40).join("\n"));

    expect(stopped.code).toBe(1);
    expect(stopped.output).toContain("Added 20 of 40");
    expect(stopped.output).toContain("The limit of Ollama is reached");
    expect(stopped.output).toContain("w2d add --left");
    // Three words at once, and the AI SDK tries each of them three times.
    expect(ai.state.requests).toBeLessThanOrEqual(20 + 9);

    ai.state.trouble = () => undefined;
    const finished = await run("add", "--left");
    expect(finished).toMatchObject({ code: 0 });
    expect(finished.output).toContain("Added 20 of 20");
    expect(anki.words().toSorted()).toEqual(wordsOf("word", 40).toSorted());
    expect(await hasLeftWords()).toBe(false);
  });

  it("stops when Anki is closed in the middle", async () => {
    const { ai, anki, runList, run } = playground;
    anki.state.onNote = (count) => {
      anki.state.open = count < 30;
    };

    const { code, output } = await runList(wordsOf("word", 60).join("\n"));

    expect(code).toBe(1);
    expect(output).toMatch(/Left \((30|31)\)/u);
    expect(ai.state.requests).toBeLessThanOrEqual(30 + 3);

    anki.state.onNote = () => {};
    anki.state.open = true;
    expect(await run("add", "--left")).toMatchObject({ code: 0 });
    expect(anki.words().toSorted()).toEqual(wordsOf("word", 60).toSorted());
  });

  it("does not ask the AI when Anki is closed, but saves the words", async () => {
    const { ai, anki, runList, hasLeftWords } = playground;
    anki.state.open = false;
    expect(await runList("word1\nword2")).toMatchObject({ code: 1 });
    expect(ai.state.requests).toBe(0);
    expect(await hasLeftWords()).toBe(true);
  });

  it("stops after the first words when the key is wrong", async () => {
    const { ai, anki, runList } = playground;
    ai.state.trouble = () => "wrong_key";
    const { code, output } = await runList(wordsOf("word", 50).join("\n"));
    expect(code).toBe(1);
    expect(output).toContain("did not accept the API key");
    expect(output).toContain("Left (50)");
    expect(ai.state.requests).toBeLessThanOrEqual(3);
    expect(anki.words()).toEqual([]);
  });

  it("adds nothing from nonsense, and one bad answer does not stop the list", async () => {
    const { ai, anki, runList } = playground;
    ai.state.trouble = (request) => (request <= 12 ? "nonsense" : undefined);
    const { output } = await runList(wordsOf("word", 20).join("\n"));
    const added = anki.words().length;
    expect(added).toBeGreaterThanOrEqual(8);
    expect(added).toBeLessThan(20);
    expect(output).toContain(`Added ${added} of 20`);
    expect(output).toContain(`Left (${20 - added})`);
  });

  it.each([
    ["an empty file", "\r\n \r\n"],
    ["another encoding", Buffer.from("\uFEFFword1\r\nслово", "utf16le")],
    ["a line without a word", "word1\n | word2 in a sentence"],
  ])("refuses %s before any request", async (_name, list) => {
    const { ai, anki, runList, hasLeftWords } = playground;
    expect(await runList(list)).toMatchObject({ code: 1 });
    expect(ai.state.requests + anki.state.requests).toBe(0);
    expect(await hasLeftWords()).toBe(false);
  });

  it("adds each word once, however many times the program is killed", async () => {
    const { anki, start, run, saveList, hasLeftWords } = playground;
    const words = wordsOf("word", 60);
    const listPath = await saveList(words);

    let args = ["add", "--file", listPath];
    for (const killAt of [1, 2, 9, 23, 24, 41, 59]) {
      const program = start(args);
      anki.state.onNote = (count) => {
        if (count >= killAt) {
          program.kill();
        }
      };
      expect((await program.finished).code).not.toBe(0);
      args = ["add", "--left"];
    }
    anki.state.onNote = () => {};

    expect(await run("add", "--left")).toMatchObject({ code: 0 });
    expect(anki.words().toSorted()).toEqual(words.toSorted());
    expect(await hasLeftWords()).toBe(false);
  });
});
