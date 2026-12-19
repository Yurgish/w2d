import type { AddWordDeps, Step } from "@w2d/core";
import type { Terminal } from "./terminal.types.ts";

/** Shows what is going on while a word is being added. */
export function terminalProgress(terminal: Terminal): NonNullable<AddWordDeps["progress"]> {
  return (step, task) => terminal.withProgress(describeStep(step), task);
}

function describeStep(step: Step): string {
  return step.kind === "analyzing" ? `Analyzing "${step.text}"` : `Looking up "${step.lemma}"`;
}
