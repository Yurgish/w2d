import { expect, it } from "vitest";
import { z } from "zod";
import type { Result } from "#domain/shared/result.ts";
import { err, ok } from "#domain/shared/result.ts";
import type { LlmError, LlmProvider } from "#ports/llm-provider.port.ts";
import type { UserChoice } from "#ports/user-choice.port.ts";
import { paceLlm } from "#use-cases/pace-llm/pace-llm.ts";
import { addWords } from "./add-words.ts";

const SEEDS = 500;
const MINUTE_MS = 60_000;

/** The same numbers for the same seed, so a failed run can be repeated. */
function createRandom(seed: number) {
  let state = seed;
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
  const whole = (from: number, to: number) => from + Math.floor(next() * (to - from + 1));
  return { whole, chance: (probability: number) => next() < probability };
}

/** Time goes on only when everybody waits, so minutes pass at once. */
function createClock() {
  let time = 0;
  const sleepers: { readonly at: number; readonly wake: () => void }[] = [];

  async function settle(): Promise<void> {
    for (let turn = 0; turn < 100; turn++) {
      await Promise.resolve();
    }
  }

  return {
    now: () => time,
    wait: (ms: number) =>
      new Promise<void>((resolve) => {
        sleepers.push({ at: time + ms, wake: resolve });
      }),
    async run(work: Promise<void>): Promise<void> {
      let isDone = false;
      const finished = work.then(() => {
        isDone = true;
      });
      await settle();
      while (!isDone) {
        sleepers.sort((one, other) => one.at - other.at);
        const next = sleepers.shift();
        if (!next) {
          throw new Error("Nobody works and nobody waits: the list hangs");
        }
        time = next.at;
        next.wake();
        await settle();
      }
      await finished;
    },
  };
}

async function simulate(seed: number) {
  const random = createRandom(seed);
  const clock = createClock();
  const texts = Array.from({ length: random.whole(0, 30) }, (_, index) => `word${index}`);
  const parallel = random.whole(1, 6);
  const requestsPerMinute = random.chance(0.5) ? random.whole(1, 20) : undefined;
  const refusals = random.chance(0.5) ? random.whole(0, 30) / 100 : 0;
  const stops = random.chance(0.3) ? 0.1 : 0;

  const started: string[] = [];
  const results: string[] = [];
  const sentAt: number[] = [];
  const pauses: { readonly from: number; readonly to: number }[] = [];
  const beforeQuestion = new Set<string>();
  let mostAtOnce = 0;
  let questionsNow = 0;
  let mostQuestions = 0;
  let startedAfterStop = 0;
  let isStopped = false;

  const model: LlmProvider = {
    async generateStructured() {
      sentAt.push(clock.now());
      const isRefused = random.chance(refusals);
      await clock.wait(random.whole(1, 5000));
      if (!isRefused) {
        return ok("answer");
      }
      const retryAfterMs = random.chance(0.5) ? random.whole(1, 90_000) : undefined;
      return err<LlmError>({
        code: "rate_limited",
        message: "Too many requests",
        ...(retryAfterMs !== undefined && { retryAfterMs }),
      });
    },
  };
  const llm = paceLlm(
    model,
    { requestsPerMinute, pauseSeconds: random.whole(1, 120), maxPauses: random.whole(0, 4) },
    {
      now: clock.now,
      wait: clock.wait,
      pause(ms) {
        pauses.push({ from: clock.now(), to: clock.now() + ms });
        return clock.wait(ms);
      },
    },
  );

  async function answer<T>(value: T): Promise<Result<T, never>> {
    questionsNow++;
    mostQuestions = Math.max(mostQuestions, questionsNow);
    await clock.wait(random.whole(0, 20_000));
    questionsNow--;
    return ok(value);
  }
  const user: UserChoice = {
    confirmSpelling: () => answer(undefined),
    chooseOption: (_, [first = ""]) => answer(first),
    chooseReadings: (_, readings) => answer(readings),
    decideDuplicate: () => answer({ kind: "add" }),
  };

  await clock.run(
    addWords(
      texts.map((text) => ({ text })),
      {
        parallel,
        user,
        async add({ text }, postponed) {
          started.push(text);
          startedAfterStop += isStopped ? 1 : 0;
          beforeQuestion.add(text);
          mostAtOnce = Math.max(mostAtOnce, beforeQuestion.size);
          try {
            for (let step = random.whole(1, 4); step > 0; step--) {
              if (random.chance(0.25)) {
                beforeQuestion.delete(text);
                const confirmed = await postponed.confirmSpelling(text);
                if (!confirmed.ok) {
                  return "left";
                }
              }
              const reply = await llm.generateStructured({
                system: "",
                prompt: text,
                schema: z.unknown(),
              });
              if (!reply.ok) {
                return "stop";
              }
            }
            return random.chance(stops) ? "stop" : "added";
          } finally {
            beforeQuestion.delete(text);
          }
        },
        shouldStop(result) {
          isStopped ||= result === "stop";
          return isStopped;
        },
        onResult: ({ text }) => void results.push(text),
      },
    ),
  );

  const most = (requestsPerMinute ?? Number.POSITIVE_INFINITY) + 1;
  return {
    texts,
    started,
    results,
    isStopped,
    startedAfterStop,
    tooManyAtOnce: Math.max(0, mostAtOnce - parallel),
    mostQuestions,
    tooFast: sentAt.filter(
      (at, index) => at - (sentAt[index - most + 1] ?? -MINUTE_MS) < MINUTE_MS,
    ),
    sentInPause: sentAt.filter((at) => pauses.some(({ from, to }) => at > from && at < to)),
  };
}

it(`keeps its promises in ${SEEDS} random lists`, async () => {
  for (let seed = 1; seed <= SEEDS; seed++) {
    const label = `seed ${seed}`;
    const run = await simulate(seed);

    expect(run.results.toSorted(), label).toEqual(run.started.toSorted());
    expect(new Set(run.results).size, label).toBe(run.results.length);
    expect(run.started, label).toEqual(run.texts.slice(0, run.started.length));
    if (!run.isStopped) {
      expect(run.started, label).toEqual(run.texts);
    }
    expect(run, label).toMatchObject({
      startedAfterStop: 0,
      tooManyAtOnce: 0,
      tooFast: [],
      sentInPause: [],
    });
    expect(run.mostQuestions, label).toBeLessThanOrEqual(1);
  }
});
