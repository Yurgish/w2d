import { styleText } from "node:util";
import type { LineMark } from "#adapters/terminal/terminal.types.ts";

export const LINE_MARKS: Readonly<Record<LineMark, string>> = {
  done: styleText("green", "✓"),
  skipped: styleText("dim", "–"),
  failed: styleText("red", "✗"),
  question: styleText("yellow", "?"),
};
