import { err, ok } from "@w2d/core";
import { vi } from "vitest";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";

/** For tests: gives the answers in order and fails like a script when there are none left. */
export function stubTerminal(...answers: (string | boolean | string[])[]) {
  const questions: string[] = [];
  const warnings: string[] = [];
  const lines: string[] = [];
  const notes: string[] = [];
  const shown: string[] = [];
  const reply = (message: string) => {
    questions.push(message);
    const answer = answers.shift();
    return answer === undefined
      ? err({ code: "no_terminal" as const, question: message })
      : ok(answer as never);
  };
  const terminal: Terminal = {
    interactive: true,
    info: (message) => void notes.push(message),
    line: (mark, message) => void lines.push(`${mark} ${message}`),
    warn: (message) => void warnings.push(message),
    confirm: vi.fn(async (message) => {
      const answer = reply(message);
      if (!answer.ok) {
        return answer;
      }
      return answer.value ? ok(undefined) : err({ code: "cancelled" as const });
    }),
    select: vi.fn(async (message) => reply(message)),
    search: vi.fn(async (message) => reply(message)),
    selectMany: vi.fn(async (message) => reply(message)),
    ask: vi.fn(async (message, _validate, suggested) => {
      const answer = reply(message);
      return answer.ok && answer.value === "" && suggested ? ok(suggested) : answer;
    }),
    edit: vi.fn(async (message, text) => {
      const answer = reply(message);
      return answer.ok && answer.value === "" ? ok(text) : answer;
    }),
    secret: vi.fn(async (message) => reply(message)),
    progress: () => ({ show: (message) => void shown.push(message), hide() {} }),
    withProgress: (_message, task) => task(),
  };
  return { terminal, questions, warnings, notes, lines, shown };
}
