import { expect, it } from "vitest";
import type { Analysis } from "#domain/analysis/analysis.schema.ts";
import ordeal from "#domain/analysis/fixtures/ordeal.json" with { type: "json" };
import type { LookupInput } from "#domain/input/lookup-input.schema.ts";
import { ok } from "#domain/shared/result.ts";
import type { UserChoice } from "#ports/user-choice.port.ts";
import { addWords } from "./add-words.ts";
import type { AddWordsDeps, ListProgress } from "./add-words.types.ts";

type Add = AddWordsDeps<string>["add"];

const tick = async () => {
  await Promise.resolve();
};
const entry = { analysis: ordeal as Analysis, input: { text: "ordeal" }, pronunciation: undefined };

async function run(texts: string[], add: Add, parallel = 2) {
  const events: string[] = [];
  const progress: ListProgress[] = [];
  const user: UserChoice = {
    confirmSpelling: async (corrected) => {
      events.push(`ask ${corrected}`);
      await tick();
      events.push(`answer ${corrected}`);
      return ok(undefined);
    },
    chooseOption: async (_, [first = ""]) => ok(first),
    chooseReadings: async (_, readings) => ok(readings),
    decideDuplicate: async () => {
      events.push("ask duplicate");
      return ok({ kind: "add" });
    },
  };
  await addWords(
    texts.map((text): LookupInput => ({ text })),
    {
      parallel,
      user,
      add,
      shouldStop: (result) => result === "stop",
      onResult: ({ text }, result) => void events.push(`${text}: ${result}`),
      onProgress: (now) => void progress.push(now),
    },
  );
  return { events, progress };
}

const askAboutTypos: Add = async ({ text }, user) => {
  await tick();
  if (!text.startsWith("typo")) {
    return "added";
  }
  const answer = await user.confirmSpelling(text);
  return answer.ok ? "corrected" : answer.error.code;
};

it("works on several words at once, but not on more than allowed", async () => {
  let active = 0;
  let most = 0;
  const { events } = await run(["a", "b", "c", "d", "e"], async () => {
    active++;
    most = Math.max(most, active);
    await tick();
    active--;
    return "added";
  });
  expect(most).toBe(2);
  expect(events).toHaveLength(5);
});

it("asks one question at a time after the other words", async () => {
  const { events, progress } = await run(["typo1", "typo2", "typo3", "a", "b"], askAboutTypos);
  const first = events.indexOf("ask typo1");
  expect(events.slice(0, first)).toEqual(["a: added", "b: added"]);
  const questions = events.filter((event) => /^(ask|answer)/u.test(event));
  expect(questions).toEqual([
    "ask typo1",
    "answer typo1",
    "ask typo2",
    "answer typo2",
    "ask typo3",
    "answer typo3",
  ]);
  expect(progress).toContainEqual(
    expect.objectContaining({ active: [{ text: "typo1" }, { text: "typo2" }] }),
  );
  expect(progress).toContainEqual({ done: 2, active: [], waiting: 3, total: 5 });
  expect(progress.at(-1)).toEqual({ done: 5, active: [], waiting: 0, total: 5 });
});

it("finishes the started words and asks nothing after a stop", async () => {
  const { events } = await run(["typo", "bad", "a", "b", "c", "d"], async (word, user) =>
    word.text === "bad" ? "stop" : askAboutTypos(word, user),
  );
  expect(events).toContain("bad: stop");
  expect(events).toContain("typo: unanswered");
  expect(events).not.toContain("ask typo");
  expect(events).not.toContain("d: added");
});

it("asks about a word of the deck only when the meaning looks new", async () => {
  const { events } = await run(["known", "new"], async ({ text }, user) => {
    const decision = await user.decideDuplicate(entry, [], text === "new" ? "add" : "skip");
    return decision.ok ? decision.value.kind : "refused";
  });
  expect(events).toEqual(["known: skip", "ask duplicate", "new: add"]);
});

it("does nothing without words", async () => {
  expect((await run([], async () => "added")).events).toEqual([]);
});
