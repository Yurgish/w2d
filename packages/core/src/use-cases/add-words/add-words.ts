import type { LookupInput } from "#domain/input/lookup-input.schema.ts";
import type { Result } from "#domain/shared/result.ts";
import { err } from "#domain/shared/result.ts";
import type { Refusal } from "#ports/user-choice.port.ts";
import type { AddWordsDeps } from "./add-words.types.ts";
import { postponeQuestions } from "./postpone-questions.ts";

const STOPPED: Refusal = {
  code: "unanswered",
  message: "Stopped because of another word before the question",
};

/**
 * Adds several words at the same time. A word with a question gives its place to the next one,
 * and the questions come one by one when there are no more words to start.
 * After `shouldStop` the started words are finished, and the rest have no result.
 */
export async function addWords<R>(
  words: readonly LookupInput[],
  deps: AddWordsDeps<R>,
): Promise<void> {
  const { parallel, user, add, shouldStop, onResult, onProgress, asking = runQuestion } = deps;
  const rest = words.values();
  const started: Promise<void>[] = [];
  let active = 0;
  let done = 0;
  let waiting = 0;
  let isStopped = false;

  let startQuestions = () => {};
  let lastQuestion: Promise<unknown> = new Promise<void>((resolve) => {
    startQuestions = resolve;
  });

  function report(): void {
    onProgress?.({ done, waiting, total: words.length });
  }

  function startNext(): void {
    while (!isStopped && active < parallel) {
      const { value: word } = rest.next();
      if (!word) {
        break;
      }
      active++;
      started.push(process(word));
    }
    if (active === 0) {
      startQuestions();
    }
  }

  async function process(word: LookupInput): Promise<void> {
    let hasPlace = true;
    const leavePlace = () => {
      if (hasPlace) {
        hasPlace = false;
        active--;
        startNext();
      }
    };

    async function postpone<T>(
      question: () => Promise<Result<T, Refusal>>,
    ): Promise<Result<T, Refusal>> {
      const answer = lastQuestion.then(() => (isStopped ? err(STOPPED) : asking(word, question)));
      lastQuestion = answer;
      waiting++;
      report();
      leavePlace();
      const answered = await answer;
      waiting--;
      report();
      return answered;
    }

    const result = await add(word, postponeQuestions(user, postpone));
    isStopped ||= shouldStop(result);
    await onResult?.(word, result);
    done++;
    report();
    leavePlace();
  }

  report();
  startNext();
  // Grows while it is being read: a finished word starts the next one.
  for (const word of started) {
    await word;
  }
}

function runQuestion<T>(_word: LookupInput, question: () => Promise<T>): Promise<T> {
  return question();
}
