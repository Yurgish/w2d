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
  const waitForTurn = limitRate(requestsPerMinute, wait, now);
  let currentPause: Promise<void> | undefined;
  let pausesSoFar = 0;
  let pausesInRow = 0;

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
        await waitForTurn();
        while (currentPause) {
          await currentPause;
        }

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

/** Each call takes the next free place, so any minute has at most `perMinute` of them. */
function limitRate(
  perMinute: number | undefined,
  wait: PaceDeps["wait"],
  now: () => number,
): () => Promise<void> {
  if (perMinute === undefined) {
    return async () => {};
  }
  const taken: number[] = [];
  return async () => {
    const current = now();
    const oldest = taken.length < perMinute ? undefined : taken.shift();
    const start = oldest === undefined ? current : Math.max(current, oldest + MINUTE_MS);
    taken.push(start);
    if (start > current) {
      await wait(start - current);
    }
  };
}
