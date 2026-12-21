import type { LlmProvider } from "#ports/llm-provider.port.ts";
import type { LlmPace, PaceDeps } from "./pace-llm.types.ts";

const MINUTE_MS = 60_000;
/** A longer one is a daily limit: there is no sense to wait for it. */
const MAX_ASKED_PAUSE_MS = 5 * MINUTE_MS;

/** The same provider for many requests at once: when it reaches its limit, all of them wait. */
export function paceLlm(
  llm: LlmProvider,
  { requestsPerMinute, pauseSeconds, maxPauses }: LlmPace,
  { wait, pause = wait, now = Date.now }: PaceDeps,
): LlmProvider {
  // Grows by a number for each request: a list is never so long that it matters.
  const sentAt: number[] = [];
  let currentPause: Promise<void> | undefined;
  let pausesSoFar = 0;
  let pausesInRow = 0;

  async function takeTurn(): Promise<void> {
    for (;;) {
      if (currentPause) {
        await currentPause;
        continue;
      }
      const oldest = requestsPerMinute === undefined ? undefined : sentAt.at(-requestsPerMinute);
      const toWait = oldest === undefined ? 0 : oldest + MINUTE_MS - now();
      if (toWait <= 0) {
        sentAt.push(now());
        return;
      }
      await wait(toWait);
    }
  }

  async function startPause(ms: number): Promise<void> {
    pausesSoFar++;
    pausesInRow++;
    currentPause = pause(ms);
    await currentPause;
    currentPause = undefined;
  }

  return {
    async generateStructured(request) {
      for (;;) {
        await takeTurn();
        const pausesBefore = pausesSoFar;
        const answer = await llm.generateStructured(request);
        // Requests that were sent together fail together, and one pause is enough for them.
        const isOutdated = pausesBefore !== pausesSoFar;
        if (answer.ok || answer.error.code !== "rate_limited") {
          if (answer.ok && !isOutdated) {
            pausesInRow = 0;
          }
          return answer;
        }
        if (isOutdated) {
          continue;
        }

        const { retryAfterMs = 0 } = answer.error;
        if (pausesInRow >= maxPauses || retryAfterMs > MAX_ASKED_PAUSE_MS) {
          return answer;
        }
        await startPause(retryAfterMs || pauseSeconds * 1000);
      }
    },
  };
}
