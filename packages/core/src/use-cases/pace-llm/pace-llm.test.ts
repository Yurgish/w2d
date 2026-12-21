import { expect, it } from "vitest";
import { z } from "zod";
import { err, ok } from "#domain/shared/result.ts";
import type { LlmError, LlmProvider } from "#ports/llm-provider.port.ts";
import { paceLlm } from "./pace-llm.ts";
import type { LlmPace } from "./pace-llm.types.ts";

const request = { system: "", prompt: "", schema: z.unknown() };
const limited = (retryAfterMs?: number) =>
  err<LlmError>({
    code: "rate_limited",
    message: "Too many requests",
    ...(retryAfterMs !== undefined && { retryAfterMs }),
  });
const tick = async () => {
  await Promise.resolve();
};

function setup(
  answers: Awaited<ReturnType<LlmProvider["generateStructured"]>>[],
  pace: Partial<LlmPace> = {},
) {
  let time = 0;
  const sentAt: number[] = [];
  const pauses: number[] = [];
  const wait = async (ms: number) => {
    const end = time + ms;
    await tick();
    time = Math.max(time, end);
  };
  const llm = paceLlm(
    {
      async generateStructured() {
        sentAt.push(time);
        await tick();
        return answers.shift() ?? ok("done");
      },
    },
    { pauseSeconds: 60, maxPauses: 2, ...pace },
    {
      wait,
      pause: (ms) => {
        pauses.push(ms);
        return wait(ms);
      },
      now: () => time,
    },
  );
  const ask = () => llm.generateStructured(request);
  return { ask, sentAt, pauses };
}

it("repeats a refused request after as long as the provider asks", async () => {
  const { ask, pauses } = setup([limited(31_000), limited()]);
  expect(await ask()).toEqual(ok("done"));
  expect(pauses).toEqual([31_000, 60_000]);
});

it("makes one pause for requests that were refused together", async () => {
  const { ask, pauses, sentAt } = setup([limited(), limited(), limited()]);
  expect(await Promise.all([ask(), ask(), ask()])).toEqual([ok("done"), ok("done"), ok("done")]);
  expect(pauses).toEqual([60_000]);
  expect(sentAt).toEqual([0, 0, 0, 60_000, 60_000, 60_000]);
});

it("gives up when the pauses do not help", async () => {
  const { ask, pauses } = setup([limited(), limited(), limited()]);
  expect(await ask()).toEqual(limited());
  expect(pauses).toHaveLength(2);
});

it("counts the pauses again after an answer", async () => {
  const { ask, pauses } = setup([limited(), limited(), ok("first"), limited(), limited()]);
  expect(await ask()).toEqual(ok("first"));
  expect(await ask()).toEqual(ok("done"));
  expect(pauses).toHaveLength(4);
});

it("does not wait for a daily limit", async () => {
  const { ask, pauses } = setup([limited(3_600_000)]);
  expect(await ask()).toEqual(limited(3_600_000));
  expect(pauses).toEqual([]);
});

it("returns other errors at once", async () => {
  const error = err<LlmError>({ code: "unauthorized", message: "Wrong key" });
  const { ask, sentAt } = setup([error]);
  expect(await ask()).toEqual(error);
  expect(sentAt).toHaveLength(1);
});

it("sends no more requests a minute than it may", async () => {
  const { ask, sentAt } = setup([], { requestsPerMinute: 2 });
  for (let sent = 0; sent < 5; sent++) {
    await ask();
  }
  expect(sentAt).toEqual([0, 0, 60_000, 60_000, 120_000]);
});
