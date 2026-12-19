import type { Attempt } from "#adapters/attempt-log/attempt.schema.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import { formatSection } from "./format-section.ts";

/** What the programs said themselves: for a problem that the usual text does not explain. */
export function formatDetails({ ai, result }: Attempt): string[] {
  const lines: string[] = [];
  for (const error of errorsOf(result)) {
    lines.push(...formatSection("Original error:", [formatError(error)]));
  }
  for (const [index, { purpose, answer }] of ai.entries()) {
    if (answer !== undefined) {
      const title = `AI answer ${index + 1} of ${ai.length}, ${purpose}:`;
      lines.push(...formatSection(title, [JSON.stringify(answer, null, 2)]));
    }
  }
  return lines;
}

function errorsOf(result: Attempt["result"]): Diagnosis[] {
  if (result.status === "failed") {
    return [result.error];
  }
  return result.notes.flatMap((note) => (note.status === "failed" ? [note.error] : []));
}

function formatError(error: Diagnosis): string {
  return "detail" in error ? `${error.code}: ${error.detail}` : error.code;
}
