import {
  autocomplete,
  confirm,
  log,
  multiselect,
  password,
  select,
  spinner,
  text,
} from "@clack/prompts";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { LINE_MARKS } from "#present/line-marks.ts";
import type { Progress, Terminal, TerminalError } from "./terminal.types.ts";

const CANCELLED: TerminalError = { code: "cancelled" };

export function createTerminal(
  interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY),
): Terminal {
  async function prompt<T extends string | boolean | readonly string[]>(
    message: string,
    show: () => Promise<T | symbol>,
  ): Promise<Result<T, TerminalError>> {
    if (!interactive) {
      return err({ code: "no_terminal", question: message });
    }
    const answer = await show();
    // Clack answers with a symbol when the user cancels.
    return typeof answer === "symbol" ? err(CANCELLED) : ok(answer);
  }

  const progress = interactive ? spinnerProgress : silentProgress;

  return {
    interactive,
    info: (message) => log.info(message),
    warn: (message) => log.warn(message),
    line: (mark, message) => log.message(message, { symbol: LINE_MARKS[mark], spacing: 0 }),
    async confirm(message, suggested = true) {
      const answer = await prompt<boolean>(message, () =>
        confirm({ message, initialValue: suggested }),
      );
      if (!answer.ok) {
        return answer;
      }
      return answer.value ? ok(undefined) : err(CANCELLED);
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
    search: (message, choices, suggested) =>
      prompt<string>(message, () =>
        autocomplete({
          message,
          options: [...choices],
          maxItems: 10,
          placeholder: "Type to search",
          ...(suggested !== undefined && { initialValue: suggested }),
        }),
      ),
    selectMany: (message, choices, suggested, { allowEmpty = false } = {}) =>
      prompt<readonly string[]>(message, () =>
        multiselect({
          message,
          options: [...choices],
          initialValues: suggested,
          required: !allowEmpty,
          maxItems: 10,
        }),
      ),
    ask: (message, validate, suggested = "") =>
      prompt<string>(message, () =>
        text({
          message,
          placeholder: suggested,
          defaultValue: suggested,
          validate: (value) => validate?.(value || suggested),
        }),
      ),
    edit: (message, initialValue) =>
      prompt<string>(message, () =>
        text({
          message,
          initialValue,
          validate: (value) => (value?.trim() ? undefined : "It cannot be empty"),
        }),
      ),
    secret: (message, validate) =>
      prompt<string>(message, () =>
        password({ message, validate: (value) => validate?.(value ?? "") }),
      ),
    progress,
    async withProgress(message, task) {
      const shown = progress(describeCliError(CANCELLED));
      shown.show(message);
      try {
        return await task();
      } finally {
        shown.hide();
      }
    },
  };
}

function silentProgress(): Progress {
  return { show() {}, hide() {} };
}

function spinnerProgress(whenCancelled: string): Progress {
  // The guide is a line that stays on the screen every time the spinner starts.
  const shown = spinner({ cancelMessage: whenCancelled, withGuide: false });
  let isShown = false;
  return {
    show(message) {
      if (isShown) {
        shown.message(message);
        return;
      }
      isShown = true;
      process.once("exit", failOnExit);
      shown.start(message);
    },
    hide() {
      if (isShown) {
        isShown = false;
        shown.clear();
        process.removeListener("exit", failOnExit);
      }
    },
  };
}

/** On Ctrl+C the spinner calls `process.exit(0)`, which would look like success. */
function failOnExit(): void {
  process.exitCode = 1;
}
