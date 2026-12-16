import { confirm, log, multiselect, select, spinner, text } from "@clack/prompts";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { CliError } from "../shared/cli-error.types.ts";
import { HistoryPrompt } from "./history-prompt.ts";
import type { Terminal } from "./terminal.types.ts";

const CANCELLED = "Cancelled, nothing was added";

export function createTerminal(
  interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY),
): Terminal {
  async function prompt<T extends string | boolean | readonly string[]>(
    message: string,
    show: () => Promise<T | symbol>,
  ): Promise<Result<T, CliError>> {
    if (!interactive) {
      return err({ code: "no_terminal", message: `Run in a terminal to answer: ${message}` });
    }
    const answer = await show();
    // Clack answers with a symbol when the user cancels.
    return typeof answer === "symbol" ? err({ code: "cancelled", message: CANCELLED }) : ok(answer);
  }

  return {
    warn: (message) => log.warn(message),
    async confirm(message, suggested = true) {
      const answer = await prompt<boolean>(message, () =>
        confirm({ message, initialValue: suggested }),
      );
      if (!answer.ok) {
        return answer;
      }
      return answer.value ? ok(undefined) : err({ code: "cancelled", message: CANCELLED });
    },
    select: (message, choices, suggested) =>
      prompt<string>(message, () =>
        select({
          message,
          options: [...choices],
          maxItems: 10,
          ...(suggested !== undefined && { initialValue: suggested }),
        }),
      ),
    selectMany: (message, choices, suggested) =>
      prompt<readonly string[]>(message, () =>
        multiselect({
          message,
          options: [...choices],
          initialValues: suggested,
          required: true,
          maxItems: 10,
        }),
      ),
    ask: (message, validate) =>
      prompt<string>(message, () =>
        text({ message, defaultValue: "", validate: (value) => validate?.(value ?? "") }),
      ),
    askWithHistory: (message, history) =>
      prompt<string>(
        message,
        async () => (await new HistoryPrompt({ message, history }).prompt()) ?? "",
      ),
    withProgress: (message, task) => (interactive ? showSpinner(message, task) : task()),
  };
}

async function showSpinner<T>(message: string, task: () => Promise<T>): Promise<T> {
  const progress = spinner({ cancelMessage: CANCELLED });
  process.once("exit", failOnExit);
  progress.start(message);
  try {
    return await task();
  } finally {
    progress.clear();
    process.removeListener("exit", failOnExit);
  }
}

/** On Ctrl+C the spinner calls `process.exit(0)`, which would look like success. */
function failOnExit(): void {
  process.exitCode = 1;
}
