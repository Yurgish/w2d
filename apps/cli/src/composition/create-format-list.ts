import { setTimeout } from "node:timers/promises";
import type { FormattedList, LlmProvider, Profile, Result } from "@w2d/core";
import { err, formatList, ok, paceLlm } from "@w2d/core";
import type { LlmLimits } from "@w2d/llm-openai-compatible";
import { formatPrompt } from "@w2d/prompts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { Diagnose } from "#commands/add/add-word.types.ts";
import { formatFormatProgress, formatPause } from "#present/add-list/format-progress.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";

const SECOND_MS = 1000;

/** Divides a list in any format, with the same limits of the AI as for adding a list. */
export function createFormatList(
  llm: LlmProvider,
  limits: LlmLimits,
  profile: Profile,
  { terminal, diagnose }: { terminal: Terminal; diagnose: Diagnose },
): (text: string) => Promise<Result<FormattedList, Diagnosis>> {
  return async (text) => {
    const progress = terminal.progress(describeCliError({ code: "cancelled" }));
    let current = formatFormatProgress(0, 0);
    progress.show(current);
    const paced = paceLlm(llm, limits, {
      wait: (ms) => setTimeout(ms),
      async pause(ms) {
        const end = Date.now() + ms;
        for (let left = ms; left > 0; left = end - Date.now()) {
          progress.show(formatPause(left));
          await setTimeout(Math.min(left, SECOND_MS));
        }
        progress.show(current);
      },
    });
    try {
      const formatted = await formatList(text, profile, {
        llm: paced,
        prompt: formatPrompt,
        onProgress(done, total) {
          current = formatFormatProgress(done, total);
          progress.show(current);
        },
      });
      if (formatted.ok) {
        return ok(formatted.value);
      }
      const { error } = formatted;
      return err(
        error.code === "wrong_answer"
          ? { code: "wrong_answer", detail: error.message }
          : await diagnose.llmError(error),
      );
    } finally {
      progress.hide();
    }
  };
}
