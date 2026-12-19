import { z } from "zod";
import type { Result } from "#domain/shared/result.ts";
import { err, ok } from "#domain/shared/result.ts";
import type { LlmError, LlmProvider } from "#ports/llm-provider.port.ts";
import type { Prompt } from "#ports/prompts.port.ts";
import type { WrongAnswer } from "./ask-structured.types.ts";

const MAX_ATTEMPTS = 2;

/**
 * Only malformed answers are retried: for other provider errors,
 * the caller knows better whether to wait, stop, or go on.
 */
export async function askStructured<T>(
  llm: LlmProvider,
  schema: z.ZodType<T>,
  build: (previousProblem?: string) => Prompt,
): Promise<Result<T, LlmError | WrongAnswer>> {
  let problem: string | undefined;
  for (let attempt = 1; ; attempt++) {
    const answer = await llm.generateStructured({ ...build(problem), schema });
    const result = answer.ok ? parse(schema, answer.value) : answer;
    if (result.ok) {
      return result;
    }

    const { code, message } = result.error;
    const retryable = code === "wrong_answer" || code === "invalid_response";
    if (!retryable || attempt === MAX_ATTEMPTS) {
      return result;
    }
    problem = message;
  }
}

function parse<T>(schema: z.ZodType<T>, value: unknown): Result<T, WrongAnswer> {
  const parsed = schema.safeParse(value);
  return parsed.success
    ? ok(parsed.data)
    : err({ code: "wrong_answer", message: z.prettifyError(parsed.error) });
}
