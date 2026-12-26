import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { parseWordList } from "#adapters/word-list/parse-word-list.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { AddRequest } from "./add-request.types.ts";

export function readList(path: string, text: string): Result<AddRequest, CliError> {
  const lines = parseWordList(text);
  return lines.ok ? ok({ kind: "list", list: { path, text, lines: lines.value } }) : lines;
}
