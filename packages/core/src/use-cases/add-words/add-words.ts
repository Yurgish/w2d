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
  const { parallel, user, add, shouldStop, asking = runQuestion } = deps;
  const { onResult, onPostponed, onProgress } = deps;
  const rest = words.values();
  const started: Promise<void>[] = [];
  const active = new Set<LookupInput>();
  let placesTaken = 0;
  let done = 0;
  let waiting = 0;
  let isStopped = false;

  let startQuestions = () => {};
  let lastQuestion: Promise<unknown> = new Promise<void>((resolve) => {
    startQuestions = resolve;
  });

  function report(): void {
    onProgress?.({ done, active: [...active], waiting, total: words.length });
  }

  function startNext(): void {
    while (!isStopped && placesTaken < parallel) {
      const { value: word } = rest.next();
      if (!word) {
        break;
      }
      placesTaken++;
      started.push(process(word));
    }
    if (placesTaken === 0) {
      startQuestions();
    }
  }

  async function process(word: LookupInput): Promise<void> {
    active.add(word);
    report();
    let hasPlace = true;
    const leavePlace = () => {
      if (hasPlace) {
        hasPlace = false;
        placesTaken--;
        startNext();
      }
    };

    async function postpone<T>(
      question: () => Promise<Result<T, Refusal>>,
    ): Promise<Result<T, Refusal>> {
      const answer = lastQuestion.then(() => (isStopped ? err(STOPPED) : asking(word, question)));
      lastQuestion = answer;
      active.delete(word);
      waiting++;
      onPostponed?.(word);
      report();
      leavePlace();
      const answered = await answer;
      waiting--;
      active.add(word);
      report();
      return answered;
    }

    const result = await add(word, postponeQuestions(user, postpone));
    isStopped ||= shouldStop(result);
    await onResult?.(word, result);
    active.delete(word);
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
